import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# ---- Problem ----

class ProblemSummary(BaseModel):
    id: str
    title: str
    difficulty: str
    tags: list[str]
    statement: str

    model_config = ConfigDict(from_attributes=True)


class ProblemDetail(ProblemSummary):
    expected_topics: dict
    # evaluation_rubric and hidden_notes are NOT exposed to the client


# ---- Session ----

class CreateSessionRequest(BaseModel):
    problem_id: str


class SessionResponse(BaseModel):
    id: uuid.UUID
    problem_id: str
    status: str
    current_step: int
    final_score: float | None
    level: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---- Step submission ----

class SubmitStepRequest(BaseModel):
    step_number: int = Field(ge=1, le=15)
    answer: str = Field(min_length=10, max_length=10000)
    time_spent_seconds: int | None = None


# ---- Feedback (mirrors evaluator output schema) ----

class StepFeedback(BaseModel):
    score: float = Field(ge=0, le=10)
    strengths: list[str]
    missing_points: list[str]
    suggestions: list[str]
    follow_up_questions: list[str]
    reference_concepts: list[str]
    ready_to_continue: bool
    degraded: bool = False  # True when LLM evaluation failed and fallback was used


class StepResponse(BaseModel):
    step_number: int
    step_name: str
    answer: str
    feedback: StepFeedback | None
    score: float | None
    next_step: int | None = None  # session.current_step after this submission; None when completed

    model_config = ConfigDict(from_attributes=True)


# ---- Report ----

class ReportResponse(BaseModel):
    session_id: uuid.UUID
    problem_title: str
    final_score: float
    level: str
    steps: list[StepResponse]
    summary: str
