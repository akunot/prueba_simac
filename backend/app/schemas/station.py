"""
Pydantic schemas for SIMAC API.

Defines request/response models for the homogenization API.
"""
from datetime import datetime
from enum import Enum
from typing import Any, Literal, Union

from pydantic import BaseModel, Field, field_validator


class HomogenizationMethod(str, Enum):
    """Enumeration of homogenization methods used for processing."""

    LINEAR_INTERPOLATION = "linear_interpolation"
    DIRECT_PREVIOUS = "direct_previous"
    DIRECT_NEXT = "direct_next"
    ND = "nd"


# Type for fields that can be numeric or "ND"
NullableFloat = Union[float, Literal["ND"]]


class StationRecord(BaseModel):
    """
    Raw measurement from a weather station.

    All numeric fields can contain a float value or "ND" (no data).
    """

    model_config = {"str_strip_whitespace": True, "populate_by_name": True}

    fecha: str = Field(..., alias="Fecha", description="Date in MM/DD/YYYY format", examples=["11/5/2015"])
    hora: str = Field(..., alias="Hora", description="Time in HH:MM:SS format", examples=["19:36:21"])
    temp: NullableFloat = Field(..., description="Temperature (°C)")
    vel_viento: NullableFloat = Field(..., description="Wind speed (m/s)")
    dir_viento: NullableFloat = Field(..., description="Wind direction (degrees)")
    dir_viento_rosa: str = Field(None, alias="dir_rosa", description="Wind rose direction (e.g. SSE)", examples=["S"])
    presion: NullableFloat = Field(..., description="Atmospheric pressure (hPa)")
    humedad: NullableFloat = Field(..., description="Relative humidity (%)")
    ppt_cincom: NullableFloat = Field(..., description="5-minute precipitation (mm)")
    rad_solar: NullableFloat = Field(..., description="Solar radiation (W/m²)")
    evt_cincom: NullableFloat = Field(..., description="5-minute evapotranspiration (mm)")

    @field_validator("dir_viento_rosa", mode="before")
    @classmethod
    def validate_wind_rose(cls, v):
        """Validate wind rose direction."""
        if v is None:
            return None
        VALID_DIRECTIONS = {
            "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
            "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO",
            "ND",
        }
        if isinstance(v, str) and v.upper() not in VALID_DIRECTIONS:
            raise ValueError(f"'{v}' is not a valid wind rose direction")
        return v.upper() if isinstance(v, str) else v

    def has_data(self, field: str) -> bool:
        """Return True if the field contains actual data (not ND)."""
        value = getattr(self, field)
        return isinstance(value, (int, float))


class ProcessedRecord(BaseModel):
    """
    Five-minute-aligned output record with traceability.

    Contains all original fields plus the method used for processing.
    """

    fecha: str
    hora: str
    temp: NullableFloat
    vel_viento: NullableFloat
    dir_viento: NullableFloat
    dir_viento_rosa: str
    presion: NullableFloat
    humedad: NullableFloat
    ppt_cincom: NullableFloat
    rad_solar: NullableFloat
    evt_cincom: NullableFloat
    method: HomogenizationMethod = Field(
        ..., description="Method used to produce this record"
    )


class HomogenizeRequest(BaseModel):
    """Request model for the homogenize endpoint."""

    station_id: str = Field(..., description="Weather station identifier", examples=["EST_001"])
    records: list[StationRecord] = Field(..., min_length=1, description="List of raw station records")


class HomogenizeResponse(BaseModel):
    """Response model for the homogenize endpoint."""

    calculation_id: str = Field(..., description="Unique identifier for this calculation")
    station_id: str = Field(..., description="Weather station identifier")
    processed_at: datetime = Field(..., description="Timestamp when processing occurred")
    results: list[ProcessedRecord] = Field(..., description="Processed five-minute records")
