"""
History router.

Provides the GET /history endpoint for retrieving past calculations.
"""
from typing import Any

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.calculation import Calculation
from app.schemas.history import HistoryItem, HistoryResponse

router = APIRouter()

DEFAULT_LIMIT = 10
MAX_LIMIT = 100


@router.get("/history", response_model=HistoryResponse)
async def get_history(
    limit: int = Query(default=DEFAULT_LIMIT, ge=1, le=MAX_LIMIT, description="Max records to return"),
    offset: int = Query(default=0, ge=0, description="Records to skip"),
    station_id: str | None = Query(default=None, description="Filter by station ID"),
    db: AsyncSession = Depends(get_db),
) -> HistoryResponse:
    """
    Retrieve calculation history with pagination.

    Returns a paginated list of past homogenization calculations,
    including metadata like station ID, timestamp, and record counts.

    Query Parameters:
        - limit: Maximum number of records to return (default: 10, max: 100)
        - offset: Number of records to skip for pagination
        - station_id: Optional filter by station identifier
    """
    # Build query with optional station filter
    base_query = select(Calculation)
    count_query = select(func.count(Calculation.calculation_id))

    if station_id:
        base_query = base_query.where(Calculation.station_id == station_id)
        count_query = count_query.where(Calculation.station_id == station_id)

    # Get total count
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Get paginated results, ordered by processed_at descending
    base_query = (
        base_query
        .order_by(Calculation.processed_at.desc())
        .limit(limit)
        .offset(offset)
    )

    result = await db.execute(base_query)
    calculations = result.scalars().all()

    # Convert to response items
    items: list[HistoryItem] = [
        HistoryItem(
            calculation_id=calc.calculation_id,
            station_id=calc.station_id,
            processed_at=calc.processed_at,
            record_count=calc.record_count,
            nd_count=calc.nd_count,
        )
        for calc in calculations
    ]

    return HistoryResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=items,
    )
