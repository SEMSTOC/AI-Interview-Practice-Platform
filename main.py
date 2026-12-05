"""
FastAPI application factory.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import connect_db, close_db
from app.api.v1.router import router as v1_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    import time, os
    os.environ["APP_START_TIME"] = str(time.time())

    # Startup
    try:
        await connect_db()
        # Seed initial data
        from app.core.database import get_database
        from app.services.interview_service import seed_coding_problems
        db = get_database()
        await seed_coding_problems(db)
    except Exception as e:
        # Allow startup even if DB is unavailable (useful in CI / dev without MongoDB)
        import logging
        logging.warning(f"DB connection failed on startup: {e}")

    yield  # App is running

    # Shutdown
    await close_db()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        description="AI-powered interview practice platform API",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # ── CORS ───────────────────────────────────────────────────────────────────
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ── Routers ────────────────────────────────────────────────────────────────
    app.include_router(v1_router)

    # ── Health check ───────────────────────────────────────────────────────────
    @app.get("/health", tags=["health"])
    async def health():
        return {"status": "ok", "version": "1.0.0", "app": settings.APP_NAME}

    return app


app = create_app()
