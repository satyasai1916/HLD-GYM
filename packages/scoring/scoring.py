from dataclasses import dataclass, field

STEP_WEIGHTS: dict[int, float] = {
    1: 0.03, 2: 0.06, 3: 0.06, 4: 0.05, 5: 0.06,
    6: 0.10, 7: 0.09, 8: 0.08, 9: 0.07, 10: 0.08,
    11: 0.06, 12: 0.07, 13: 0.06, 14: 0.06, 15: 0.07,
}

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

LEVEL_THRESHOLDS = [
    (90, "Principal"),
    (80, "Staff"),
    (70, "Senior"),
    (55, "Mid"),
    (0, "Junior"),
]


@dataclass
class ScoringResult:
    raw_score: float
    final_score: float
    level: str
    step_scores: dict[int, float]
    step_weights: dict[int, float] = field(default_factory=lambda: STEP_WEIGHTS.copy())
    missing_steps: list[int] = field(default_factory=list)


def compute_final_score(step_scores: dict[int, float]) -> ScoringResult:
    """
    step_scores: {step_number: score_0_to_10}
    Missing steps default to 0. Returns ScoringResult with final_score on 0–100 scale.
    """
    weighted_sum = sum(
        step_scores.get(step, 0.0) * weight for step, weight in STEP_WEIGHTS.items()
    )
    raw = round(weighted_sum * 10, 1)
    level = next(lv for threshold, lv in LEVEL_THRESHOLDS if raw >= threshold)
    missing = [s for s in range(1, 16) if s not in step_scores]
    return ScoringResult(
        raw_score=raw,
        final_score=raw,
        level=level,
        step_scores=step_scores,
        missing_steps=missing,
    )


def generate_summary(result: ScoringResult, problem_title: str) -> str:
    strong = sorted(
        [(s, sc) for s, sc in result.step_scores.items() if sc >= 7], key=lambda x: -x[1]
    )[:3]
    weak = sorted(
        [(s, sc) for s, sc in result.step_scores.items() if sc < 5], key=lambda x: x[1]
    )[:3]

    parts = [f"You scored {result.final_score}/100 ({result.level} level) on {problem_title}."]
    if strong:
        parts.append(f"Strongest areas: {', '.join(STEP_NAMES[s] for s, _ in strong)}.")
    if weak:
        parts.append(f"Focus on improving: {', '.join(STEP_NAMES[s] for s, _ in weak)}.")
    return " ".join(parts)
