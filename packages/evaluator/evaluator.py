import json
import pathlib
from typing import Any

import litellm
from tenacity import retry, stop_after_attempt, wait_exponential

PROMPTS_DIR = pathlib.Path(__file__).parents[1] / "prompts"

PROVIDER_MODEL_MAP: dict[str, str] = {
    "openai": "gpt-4o",
    "anthropic": "claude-sonnet-4-5",
    "gemini": "gemini/gemini-1.5-pro",
}

MAX_PRIOR_CONTEXT_CHARS = 3000

REQUIRED_KEYS = {
    "score",
    "strengths",
    "missing_points",
    "suggestions",
    "follow_up_questions",
    "reference_concepts",
    "ready_to_continue",
}


class EvaluationError(Exception):
    pass


def _load_prompt(step_number: int) -> str:
    matches = list(PROMPTS_DIR.glob(f"step_{step_number:02d}_*.txt"))
    if not matches:
        raise FileNotFoundError(f"No prompt file found for step {step_number}")
    return matches[0].read_text()


def _build_prior_context(prior_steps: list[dict]) -> str:
    lines = []
    for s in prior_steps:
        full = s["answer"]
        truncated = len(full) > 200
        preview = full[:200].replace("\n", " ")
        suffix = "..." if truncated else ""
        lines.append(f"Step {s['step_number']} ({s['step_name']}): {preview}{suffix}")
    text = "\n".join(lines)
    return text[:MAX_PRIOR_CONTEXT_CHARS]


def _build_messages(
    step_number: int,
    step_name: str,
    problem_title: str,
    problem_statement: str,
    key_signals: list[str],
    user_answer: str,
    prior_context: str,
) -> list[dict]:
    system_base = (PROMPTS_DIR / "system_base.txt").read_text()
    step_prompt = _load_prompt(step_number)

    system = system_base.format_map(
        {
            "step_number": step_number,
            "step_name": step_name,
            "problem_title": problem_title,
            "prior_context": prior_context or "No prior steps.",
        }
    )
    signals_text = "\n".join(f"- {s}" for s in key_signals) if key_signals else "- (none specified)"
    # Wrap user answer in delimiters to reduce prompt injection risk
    user = step_prompt.format_map(
        {
            "problem_statement": problem_statement,
            "user_answer": f"<candidate_answer>\n{user_answer}\n</candidate_answer>",
            "key_signals": signals_text,
        }
    )
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


@retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=4))
async def evaluate_step(
    step_number: int,
    step_name: str,
    answer: str,
    problem: dict,
    prior_steps: list[dict],
    ai_provider: str,
    ai_key: str,
) -> dict:
    model = PROVIDER_MODEL_MAP.get(ai_provider.lower())
    if not model:
        raise EvaluationError(f"Unknown AI provider: {ai_provider!r}. Use: openai, anthropic, gemini")

    key_signals = (
        problem.get("evaluation_rubric", {})
        .get(f"step_{step_number}", {})
        .get("key_signals", [])
    )
    prior_context = _build_prior_context(prior_steps)

    messages = _build_messages(
        step_number=step_number,
        step_name=step_name,
        problem_title=problem["title"],
        problem_statement=problem["statement"],
        key_signals=key_signals,
        user_answer=answer,
        prior_context=prior_context,
    )

    kwargs: dict[str, Any] = {
        "model": model,
        "messages": messages,
        "api_key": ai_key,
        "temperature": 0.3,
        "max_tokens": 1000,
    }
    if ai_provider.lower() in ("openai", "gemini"):
        kwargs["response_format"] = {"type": "json_object"}

    response = await litellm.acompletion(**kwargs)
    content = response.choices[0].message.content

    if content is None:
        raise EvaluationError("LLM returned no text content (tool-call or refusal response)")

    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        raise EvaluationError(f"LLM returned invalid JSON: {exc}") from exc

    missing = REQUIRED_KEYS - data.keys()
    if missing:
        raise EvaluationError(f"LLM response missing keys: {missing}")

    # Clamp score to valid range
    data["score"] = max(0.0, min(10.0, float(data["score"])))
    return data
