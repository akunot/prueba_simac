"""
SIMAC Homogenization API - Main Application Entry Point.

This module initializes the FastAPI application, configures CORS,
and registers all routers.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import engine
from app.routers import health, homogenize, history


@asynccontextmanager
async def lifespan(app: FastAPI) -> None:
    """
    Lifespan context manager for startup and shutdown events.

    - Startup: Create all database tables
    - Shutdown: Dispose engine connections
    """
    # Startup: Create tables (comment out in production - use Alembic migrations)
    # async with engine.begin() as conn:
    #     await conn.run_sync(Base.metadata.create_all)

    yield

    # Shutdown: Dispose engine connections
    await engine.dispose()


# Create FastAPI application
app = FastAPI(
    title="SIMAC Homogenization API",
    description=(
        "API for homogenizing irregular weather station data "
        "into 5-minute interval data using linear interpolation."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Load settings
settings = get_settings()

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(homogenize.router, prefix="/api/v1", tags=["Homogenization"])
app.include_router(history.router, prefix="/api/v1", tags=["History"])
