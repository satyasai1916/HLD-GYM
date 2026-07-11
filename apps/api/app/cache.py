import hashlib
import json

from app.config import settings

_redis = None


async def get_redis():
    global _redis
    if not settings.redis_url:
        return None
    if _redis is None:
        from redis.asyncio import Redis
        _redis = Redis.from_url(settings.redis_url, decode_responses=True)
    return _redis


async def get_cached_feedback(problem_id: str, step: int, answer: str) -> dict | None:
    r = await get_redis()
    if r is None:
        return None
    key = f"feedback:{problem_id}:{step}:{hashlib.sha256(answer.encode()).hexdigest()[:16]}"
    raw = await r.get(key)
    return json.loads(raw) if raw else None


async def cache_feedback(
    problem_id: str, step: int, answer: str, feedback: dict, ttl: int = 3600
) -> None:
    r = await get_redis()
    if r is None:
        return
    key = f"feedback:{problem_id}:{step}:{hashlib.sha256(answer.encode()).hexdigest()[:16]}"
    await r.setex(key, ttl, json.dumps(feedback))
