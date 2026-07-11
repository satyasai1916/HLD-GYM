import uuid

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.cache import cache_feedback, get_cached_feedback
from app.database import get_db
from app.models import Problem, Session, Step
from app.schemas import (
    CreateSessionRequest,
    ReportResponse,
    SessionResponse,
    StepFeedback,
    StepResponse,
    SubmitStepRequest,
)
from app.services.evaluator import STEP_NAMES, evaluate_step
from app.services.scoring import compute_final_score

router = APIRouter(tags=["sessions"])


@router.post("/sessions", response_model=SessionResponse, status_code=201)
async def create_session(
    body: CreateSessionRequest,
    db: AsyncSession = Depends(get_db),
) -> Session:
    problem = await db.get(Problem, body.problem_id)
    if not problem:
        raise HTTPException(status_code=404, detail=f"Problem '{body.problem_id}' not found")

    session = Session(problem_id=body.problem_id)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


@router.get("/sessions/{session_id}", response_model=SessionResponse)
async def get_session(
    session_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> Session:
    session = await db.get(Session, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.get("/sessions/{session_id}/steps", response_model=list[StepResponse])
async def get_steps(
    session_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> list[StepResponse]:
    """Returns all steps submitted so far for a session (for UI state restore on refresh)."""
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.steps))
        .where(Session.id == session_id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return [
        StepResponse(
            step_number=s.step_number,
            step_name=s.step_name,
            answer=s.answer,
            feedback=StepFeedback(**s.feedback) if s.feedback else None,
            score=s.score,
        )
        for s in session.steps
    ]


@router.post("/sessions/{session_id}/steps", response_model=StepResponse)
async def submit_step(
    session_id: uuid.UUID,
    body: SubmitStepRequest,
    db: AsyncSession = Depends(get_db),
    ai_provider: str = Header(default="openai", alias="X-AI-Provider"),
    ai_key: str = Header(alias="X-AI-Key"),
) -> StepResponse:
    # Load session with steps and problem in a single query
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.steps), selectinload(Session.problem))
        .where(Session.id == session_id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status != "in_progress":
        raise HTTPException(status_code=409, detail="Session is already completed or abandoned")
    if body.step_number != session.current_step:
        raise HTTPException(
            status_code=422,
            detail=f"Expected step {session.current_step}, got {body.step_number}. "
                   "Steps must be submitted in order.",
        )

    problem = session.problem
    step_name = STEP_NAMES.get(body.step_number, f"Step {body.step_number}")

    # Check Redis cache before calling the LLM
    cached = await get_cached_feedback(problem.id, body.step_number, body.answer)
    if cached:
        feedback = StepFeedback(**cached)
    else:
        feedback = await evaluate_step(
            step_number=body.step_number,
            answer=body.answer,
            problem=problem,
            prior_steps=session.steps,
            ai_provider=ai_provider,
            ai_key=ai_key,
        )
        if not feedback.degraded:
            await cache_feedback(problem.id, body.step_number, body.answer, feedback.model_dump())

    # Upsert the Step row (handles re-submission of the current step)
    existing = next(
        (s for s in session.steps if s.step_number == body.step_number), None
    )
    if existing:
        existing.answer = body.answer
        existing.feedback = feedback.model_dump()
        existing.score = feedback.score
        existing.time_spent_seconds = body.time_spent_seconds
        step = existing
    else:
        step = Step(
            session_id=session_id,
            step_number=body.step_number,
            step_name=step_name,
            answer=body.answer,
            feedback=feedback.model_dump(),
            score=feedback.score,
            time_spent_seconds=body.time_spent_seconds,
        )
        db.add(step)

    # Advance session or complete it
    if body.step_number == 15:
        step_scores = {s.step_number: s.score for s in session.steps if s.score is not None}
        step_scores[body.step_number] = feedback.score
        final_score, level = compute_final_score(step_scores)
        session.final_score = final_score
        session.level = level
        session.status = "completed"
    else:
        session.current_step = body.step_number + 1

    await db.commit()
    await db.refresh(step)

    return StepResponse(
        step_number=step.step_number,
        step_name=step.step_name,
        answer=step.answer,
        feedback=StepFeedback(**step.feedback) if step.feedback else None,
        score=step.score,
        next_step=session.current_step if session.status == "in_progress" else None,
    )


@router.get("/sessions/{session_id}/report", response_model=ReportResponse)
async def get_report(
    session_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
) -> ReportResponse:
    result = await db.execute(
        select(Session)
        .options(selectinload(Session.steps), selectinload(Session.problem))
        .where(Session.id == session_id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status != "completed":
        raise HTTPException(status_code=409, detail="Interview is not yet completed")

    steps = [
        StepResponse(
            step_number=s.step_number,
            step_name=s.step_name,
            answer=s.answer,
            feedback=StepFeedback(**s.feedback) if s.feedback else None,
            score=s.score,
        )
        for s in session.steps
    ]

    # Generate a simple narrative summary
    scored = {s.step_number: s.score for s in session.steps if s.score is not None}
    strong = sorted([(n, sc) for n, sc in scored.items() if sc >= 7], key=lambda x: -x[1])[:3]
    weak = sorted([(n, sc) for n, sc in scored.items() if sc < 5], key=lambda x: x[1])[:3]
    summary_parts = [
        f"You scored {session.final_score}/100 ({session.level} level) on {session.problem.title}."
    ]
    if strong:
        names = ", ".join(STEP_NAMES[n] for n, _ in strong if n in STEP_NAMES)
        summary_parts.append(f"Strongest areas: {names}.")
    if weak:
        names = ", ".join(STEP_NAMES[n] for n, _ in weak if n in STEP_NAMES)
        summary_parts.append(f"Focus on improving: {names}.")

    return ReportResponse(
        session_id=session.id,
        problem_title=session.problem.title,
        final_score=session.final_score or 0.0,
        level=session.level or "Junior",
        steps=steps,
        summary=" ".join(summary_parts),
    )
