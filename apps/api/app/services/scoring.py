STEP_WEIGHTS: dict[int, float] = {
    1: 0.03, 2: 0.06, 3: 0.06, 4: 0.05, 5: 0.06,
    6: 0.10, 7: 0.09, 8: 0.08, 9: 0.07, 10: 0.08,
    11: 0.06, 12: 0.07, 13: 0.06, 14: 0.06, 15: 0.07,
}

LEVEL_THRESHOLDS = [
    (90, "Principal"),
    (80, "Staff"),
    (70, "Senior"),
    (55, "Mid"),
    (0, "Junior"),
]


def compute_final_score(step_scores: dict[int, float]) -> tuple[float, str]:
    """
    step_scores: {step_number: score_0_to_10}
    Returns (final_score_0_to_100, level_string).
    """
    weighted_sum = sum(
        step_scores.get(step, 0.0) * weight
        for step, weight in STEP_WEIGHTS.items()
    )
    raw = round(weighted_sum * 10, 1)
    level = next(lv for threshold, lv in LEVEL_THRESHOLDS if raw >= threshold)
    return raw, level
