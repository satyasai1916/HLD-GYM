from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Problem
from app.schemas import ProblemDetail, ProblemSummary

router = APIRouter(tags=["problems"])

DIFFICULTY_ORDER = {"easy": 0, "medium": 1, "hard": 2}


@router.get("/problems", response_model=list[ProblemSummary])
async def list_problems(db: AsyncSession = Depends(get_db)) -> list[Problem]:
    result = await db.execute(select(Problem))
    problems = result.scalars().all()
    return sorted(problems, key=lambda p: DIFFICULTY_ORDER.get(p.difficulty, 99))


@router.get("/problems/{problem_id}", response_model=ProblemDetail)
async def get_problem(problem_id: str, db: AsyncSession = Depends(get_db)) -> Problem:
    problem = await db.get(Problem, problem_id)
    if not problem:
        raise HTTPException(status_code=404, detail=f"Problem '{problem_id}' not found")
    return problem
