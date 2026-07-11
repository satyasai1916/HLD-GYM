"""
Reads all YAML files from packages/problems/, validates them, and upserts into the DB.
Run via: python apps/api/scripts/seed_problems.py
Idempotent — safe to run multiple times.
"""

import asyncio
import pathlib
import sys

import yaml
from pydantic import BaseModel, ValidationError
from sqlalchemy.dialects.postgresql import insert as pg_insert

# Allow running from repo root
sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))

from app.database import AsyncSessionLocal  # noqa: E402
from app.models import Problem  # noqa: E402

PROBLEMS_DIR = pathlib.Path(__file__).parents[3] / "packages" / "problems"


class ProblemYAML(BaseModel):
    id: str
    title: str
    difficulty: str
    tags: list[str] = []
    statement: str
    expected_topics: dict = {}
    evaluation_rubric: dict = {}
    hidden_interviewer_notes: str = ""
    reference_solution: dict = {}


async def main() -> None:
    yaml_files = list(PROBLEMS_DIR.glob("*.yaml"))
    if not yaml_files:
        print(f"No YAML files found in {PROBLEMS_DIR}")
        sys.exit(1)

    problems_data = []
    for path in yaml_files:
        raw = yaml.safe_load(path.read_text())
        try:
            validated = ProblemYAML(**raw)
        except ValidationError as e:
            print(f"YAML validation failed for {path.name}:\n{e}")
            sys.exit(1)
        problems_data.append(validated)
        print(f"  Validated: {path.name}")

    async with AsyncSessionLocal() as db:
        for p in problems_data:
            stmt = (
                pg_insert(Problem)
                .values(
                    id=p.id,
                    title=p.title,
                    difficulty=p.difficulty,
                    tags=p.tags,
                    statement=p.statement,
                    expected_topics=p.expected_topics,
                    evaluation_rubric=p.evaluation_rubric,
                    hidden_notes=p.hidden_interviewer_notes,
                    reference_solution=p.reference_solution,
                )
                .on_conflict_do_update(
                    index_elements=["id"],
                    set_={
                        "title": p.title,
                        "difficulty": p.difficulty,
                        "tags": p.tags,
                        "statement": p.statement,
                        "expected_topics": p.expected_topics,
                        "evaluation_rubric": p.evaluation_rubric,
                        "hidden_notes": p.hidden_interviewer_notes,
                        "reference_solution": p.reference_solution,
                    },
                )
            )
            await db.execute(stmt)
        await db.commit()

    print(f"\nSeeded {len(problems_data)} problem(s) successfully.")


if __name__ == "__main__":
    asyncio.run(main())
