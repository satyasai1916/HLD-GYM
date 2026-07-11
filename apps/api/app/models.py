import uuid
from datetime import UTC, datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

# sa.Uuid is cross-dialect: maps to uuid on PostgreSQL, CHAR(32) on SQLite.
# This keeps tests (SQLite) and production (PostgreSQL) working with the same model.


class Problem(Base):
    __tablename__ = "problems"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    difficulty: Mapped[str] = mapped_column(String(20))
    tags: Mapped[list] = mapped_column(JSON, default=list)
    statement: Mapped[str] = mapped_column(Text)
    expected_topics: Mapped[dict] = mapped_column(JSON, default=dict)
    evaluation_rubric: Mapped[dict] = mapped_column(JSON, default=dict)
    hidden_notes: Mapped[str] = mapped_column(Text, default="")
    reference_solution: Mapped[dict] = mapped_column(JSON, default=dict)

    sessions: Mapped[list["Session"]] = relationship(back_populates="problem")


class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    problem_id: Mapped[str] = mapped_column(ForeignKey("problems.id"))
    user_id: Mapped[str | None] = mapped_column(String(200), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="in_progress")
    current_step: Mapped[int] = mapped_column(Integer, default=1)
    final_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(UTC))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), onupdate=lambda: datetime.now(UTC)
    )

    problem: Mapped["Problem"] = relationship(back_populates="sessions")
    steps: Mapped[list["Step"]] = relationship(
        back_populates="session", order_by="Step.step_number"
    )


class Step(Base):
    __tablename__ = "steps"
    __table_args__ = (
        UniqueConstraint("session_id", "step_number", name="uq_session_step"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    session_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sessions.id"))
    step_number: Mapped[int] = mapped_column(Integer)
    step_name: Mapped[str] = mapped_column(String(100))
    answer: Mapped[str] = mapped_column(Text)
    feedback: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    score: Mapped[float | None] = mapped_column(Float, nullable=True)
    time_spent_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(UTC))

    session: Mapped["Session"] = relationship(back_populates="steps")
