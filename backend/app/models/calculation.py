"""
SQLAlchemy ORM models for SIMAC.

Defines the database schema for storing homogenization calculations.
"""
import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Index, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Calculation(Base):
    """
    Represents a homogenization calculation result.

    Stores the original request data and the processed five-minute
    interval results for later retrieval and history viewing.
    """

    __tablename__ = "calculations"

    # Primary key - UUID
    calculation_id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # Station identifier
    station_id: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
    )

    # When the calculation was performed
    processed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Count of original records
    record_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    # Count of ND (no data) records in the result
    nd_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
    )

    # Original records as JSON
    original_records: Mapped[list[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    # Processed results as JSON
    processed_records: Mapped[list[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    # Optional metadata
    metadata: Mapped[dict[str, Any] | None] = mapped_column(
        JSON,
        nullable=True,
    )

    # Indexes for common queries
    __table_args__ = (
        Index("ix_calculations_station_processed", "station_id", "processed_at"),
        Index("ix_calculations_processed_desc", "processed_at.desc"),
    )

    def __repr__(self) -> str:
        return (
            f"<Calculation(id={self.calculation_id}, "
            f"station={self.station_id}, "
            f"records={self.record_count})>"
        )
