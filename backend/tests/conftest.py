"""Test configuration and fixtures for SIMAC tests."""
import pytest
from datetime import datetime

from app.schemas.station import StationRecord, ProcessedRecord


@pytest.fixture
def sample_records() -> list[StationRecord]:
    """Sample weather station records for testing."""
    return [
        StationRecord(
            fecha="11/5/2015",
            hora="19:36:21",
            temp=16.17,
            vel_viento=0,
            dir_viento=169,
            dir_viento_rosa="S",
            presion=594.36,
            humedad=94,
            ppt_cincom=6.6,
            rad_solar=0,
            evt_cincom=1.83,
        ),
        StationRecord(
            fecha="11/5/2015",
            hora="19:42:24",
            temp=16.11,
            vel_viento=0.89,
            dir_viento=165,
            dir_viento_rosa="SSE",
            presion=594.44,
            humedad=94,
            ppt_cincom=0,
            rad_solar=0,
            evt_cincom=0,
        ),
    ]


@pytest.fixture
def single_record() -> list[StationRecord]:
    """Single weather station record for testing."""
    return [
        StationRecord(
            fecha="11/5/2015",
            hora="19:36:21",
            temp=16.17,
            vel_viento=0,
            dir_viento=169,
            dir_viento_rosa="S",
            presion=594.36,
            humedad=94,
            ppt_cincom=6.6,
            rad_solar=0,
            evt_cincom=1.83,
        ),
    ]
