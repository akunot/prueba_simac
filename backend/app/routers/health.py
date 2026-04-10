"""
Health check router.

Provides endpoints for checking API and database health status.
"""
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

router = APIRouter()


@router.get("/health")
async def health_check() -> dict:
    """
    Basic health check endpoint.

    Returns the current status of the API.
    """
    return {"status": "ok", "service": "simac-api"}


@router.get("/health/db")
async def database_health_check(
    db: AsyncSession = Depends(get_db),
) -> dict:
    """
    Database health check endpoint.

    Performs a simple query to verify database connectivity.
    """
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as e:
        return {"status": "error", "database": "disconnected", "detail": str(e)}
