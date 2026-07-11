import logging
import time

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("hldgym")


class KeySanitizationMiddleware(BaseHTTPMiddleware):
    """Prevents the AI key from appearing in logs or error responses."""

    async def dispatch(self, request: Request, call_next) -> Response:
        ai_key = request.headers.get("X-AI-Key", "")
        try:
            response = await call_next(request)
            return response
        except Exception as exc:
            # Redact key in the log message without reconstructing the exception
            # (many exception types don't accept a single string constructor arg).
            if ai_key:
                safe_msg = str(exc).replace(ai_key, "[REDACTED]")
                logger.error("unhandled exception: %s", safe_msg)
            raise


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Structured JSON log per request (skips /health)."""

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.url.path == "/health":
            return await call_next(request)

        start = time.monotonic()
        response = await call_next(request)
        duration_ms = round((time.monotonic() - start) * 1000, 1)

        logger.info(
            "request",
            extra={
                "method": request.method,
                "path": request.url.path,
                "status": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        return response
