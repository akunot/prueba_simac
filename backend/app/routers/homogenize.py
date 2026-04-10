"""
Homogenization router.

Provides the POST /homogenize endpoint for processing weather station data.
"""
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.calculation import Calculation
from app.schemas.station import HomogenizeRequest, HomogenizeResponse
from app.services.interpolation import process_records

router = APIRouter()


@router.post("/homogenize", response_model=HomogenizeResponse)
async def homogenize(
    request: HomogenizeRequest,
    db: AsyncSession = Depends(get_db),
) -> HomogenizeResponse:
    """
    Process irregular weather station data into 5-minute interval data.

    This endpoint takes a list of raw weather station records with
    irregular timestamps and returns homogenized data at 5-minute intervals
    using linear interpolation, direct assignment, or ND (no data) labels.

    The algorithm:
    1. Generates a 5-minute grid between the first and last record
    2. For each grid point, finds the nearest previous and next records
    3. Applies the SIMAC decision table to choose the processing method
    4. Returns processed records with method traceability
    """
    # Generate calculation ID
    calculation_id = str(uuid.uuid4())
    processed_at = datetime.utcnow()

    # Process records using the interpolation service
    results, nd_count = process_records(request.station_id, request.records)

    # Create calculation record for persistence
    original_records = [
        record.model_dump() for record in request.records
    ]
    processed_records = [
        result.model_dump() for result in results
    ]

    calculation = Calculation(
        calculation_id=calculation_id,
        station_id=request.station_id,
        processed_at=processed_at,
        record_count=len(request.records),
        nd_count=nd_count,
        original_records=original_records,
        processed_records=processed_records,
        calculation_metadata=None,
    )

    # Add to database and commit
    db.add(calculation)
    await db.commit()
    await db.refresh(calculation)

    # Return response
    return HomogenizeResponse(
        calculation_id=calculation_id,
        station_id=request.station_id,
        processed_at=processed_at,
        results=results,
    )
