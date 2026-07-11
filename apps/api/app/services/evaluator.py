"""
Thin adapter between the sessions router and the evaluator package.
Phase 2: returns a stub. Phase 3: replaced with real LiteLLM call.
"""

from app.models import Problem, Step
from app.schemas import StepFeedback

STEP_NAMES: dict[int, str] = {
    1: "Requirement Clarification",
    2: "Functional Requirements",
    3: "Non-Functional Requirements",
    4: "Scale Estimation",
    5: "Core Entities",
    6: "High-Level Architecture",
    7: "Service Decomposition",
    8: "APIs and Event Contracts",
    9: "Database Selection",
    10: "Data Flow",
    11: "Caching",
    12: "Reliability",
    13: "Security",
    14: "Observability",
    15: "Tradeoffs",
}

DEGRADED_FEEDBACK = StepFeedback(
    score=0.0,
    strengths=[],
    missing_points=[],
    suggestions=[],
    follow_up_questions=[],
    reference_concepts=[],
    ready_to_continue=True,
    degraded=True,
)


async def evaluate_step(
    step_number: int,
    answer: str,
    problem: Problem,
    prior_steps: list[Step],
    ai_provider: str,
    ai_key: str,
) -> StepFeedback:
    step_name = STEP_NAMES.get(step_number, f"Step {step_number}")

    try:
        from packages.evaluator.evaluator import evaluate_step as _evaluate
        result = await _evaluate(
            step_number=step_number,
            step_name=step_name,
            answer=answer,
            problem={
                "id": problem.id,
                "title": problem.title,
                "statement": problem.statement,
                "evaluation_rubric": problem.evaluation_rubric,
            },
            prior_steps=[
                {"step_number": s.step_number, "step_name": s.step_name, "answer": s.answer}
                for s in prior_steps
            ],
            ai_provider=ai_provider,
            ai_key=ai_key,
        )
        return StepFeedback(**result)
    except ImportError:
        # Evaluator package not yet installed — return stub during Phase 2
        return StepFeedback(
            score=7.0,
            strengths=["Answer received — evaluator not yet wired"],
            missing_points=[],
            suggestions=[],
            follow_up_questions=[],
            reference_concepts=[],
            ready_to_continue=True,
        )
    except Exception:
        return DEGRADED_FEEDBACK
