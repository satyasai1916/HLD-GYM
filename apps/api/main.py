from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.middleware import KeySanitizationMiddleware, RequestLoggingMiddleware
from app.routers import problems, sessions

app = FastAPI(
    title="HLDGym API",
    version="0.1.0",
    # Disable docs in production via env var
    docs_url="/docs" if settings.log_format != "json" else None,
    redoc_url="/redoc" if settings.log_format != "json" else None,
)

app.add_middleware(KeySanitizationMiddleware)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(problems.router, prefix="/api/v1")
app.include_router(sessions.router, prefix="/api/v1")


@app.get("/health", tags=["meta"])
async def health() -> dict:
    from sqlalchemy import text
    from app.database import AsyncSessionLocal
    db_status = "ok"
    try:
        async with AsyncSessionLocal() as db:
            await db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"
    return {"status": "ok", "db": db_status, "version": "0.1.0"}
