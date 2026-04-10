"""
Pydantic schemas for history API.

Defines request/response models for retrieving calculation history.
"""
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class HistoryItem(BaseModel):
    """Single history item representing a past calculation."""

    calculation_id: str = Field(..., description="Unique identifier for the calculation")
    station_id: str = Field(..., description="Weather station identifier")
    processed_at: datetime = Field(..., description="Timestamp when processing occurred")
    record_count: int = Field(..., description="Number of original records processed")
    nd_count: int = Field(..., description="Number of ND (no data) values in result")


class HistoryResponse(BaseModel):
    """Response model for the history endpoint."""

    total: int = Field(..., description="Total number of calculations matching the query")
    limit: int = Field(..., description="Limit used for pagination")
    offset: int = Field(..., description="Offset used for pagination")
    items: list[HistoryItem] = Field(..., description="List of calculation history items")
