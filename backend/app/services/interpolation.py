"""
Interpolation Service - Core Business Logic.

This module implements the SIMAC homogenization algorithm for converting
irregular weather station data into 5-minute interval data.
"""
from datetime import datetime, timedelta
from enum import StrEnum

from app.schemas.station import (
    HomogenizationMethod,
    NullableFloat,
    ProcessedRecord,
    StationRecord,
)


# =============================================================================
# Constants - No Magic Numbers
# =============================================================================

FIVE_MINUTES_SECONDS = 5 * 60  # 300s - window for finding neighbors
HALF_WINDOW_SECONDS = 2.5 * 60  # 150s - threshold for direct assignment
FIVE_MINUTE_INTERVAL = timedelta(minutes=5)

# Numeric fields that support interpolation
NUMERIC_FIELDS = [
    "temp",
    "vel_viento",
    "dir_viento",
    "presion",
    "humedad",
    "ppt_cincom",
    "rad_solar",
    "evt_cincom",
]

# Categorical fields (no interpolation, just selection)
CATEGORICAL_FIELDS = ["dir_viento_rosa"]


# =============================================================================
# Decision Table - Pure Function
# =============================================================================


def decide_method(
    delta_prev_s: float | None,
    delta_next_s: float | None,
    prev_has_data: bool,
    next_has_data: bool,
) -> HomogenizationMethod:
    """
    Apply the SIMAC decision table to choose a homogenization method.

    Args:
        delta_prev_s: Distance in seconds to previous record (None if not found).
        delta_next_s: Distance in seconds to next record (None if not found).
        prev_has_data: Whether the previous record contains valid (non-ND) data.
        next_has_data: Whether the next record contains valid (non-ND) data.

    Returns:
        The HomogenizationMethod to apply.
    """
    prev_in_window = delta_prev_s is not None and delta_prev_s < FIVE_MINUTES_SECONDS
    next_in_window = delta_next_s is not None and delta_next_s < FIVE_MINUTES_SECONDS
    prev_near = delta_prev_s is not None and delta_prev_s < HALF_WINDOW_SECONDS
    next_near = delta_next_s is not None and delta_next_s < HALF_WINDOW_SECONDS

    if prev_in_window and next_in_window and prev_has_data and next_has_data:
        return HomogenizationMethod.LINEAR_INTERPOLATION

    if prev_near and prev_has_data and not (next_in_window and next_has_data):
        return HomogenizationMethod.DIRECT_PREVIOUS

    if next_near and next_has_data and not (prev_in_window and prev_has_data):
        return HomogenizationMethod.DIRECT_NEXT

    return HomogenizationMethod.ND


# =============================================================================
# Helper Functions - Single Responsibility
# =============================================================================


def parse_record_timestamp(fecha: str, hora: str) -> datetime:
    """
    Parse a station record timestamp.

    Args:
        fecha: Date in MM/DD/YYYY format
        hora: Time in HH:MM:SS format

    Returns:
        datetime object

    Raises:
        ValueError: If the timestamp format does not match.
    """
    raw = f"{fecha} {hora}"
    try:
        return datetime.strptime(raw, "%m/%d/%Y %H:%M:%S")
    except ValueError as exc:
        raise ValueError(
            f"Cannot parse timestamp '{raw}'. "
            f"Expected format: MM/DD/YYYY HH:MM:SS"
        ) from exc


def format_datetime(dt: datetime) -> tuple[str, str]:
    """
    Format a datetime as fecha/hora strings.

    Returns:
        Tuple of (fecha, hora) strings in MM/DD/YYYY and HH:MM:SS format.
    """
    fecha = dt.strftime("%-m/%-d/%Y")  # Linux format (no leading zeros)
    hora = dt.strftime("%H:%M:%S")
    return fecha, hora


def generate_five_minute_grid(
    start: datetime,
    end: datetime,
) -> list[datetime]:
    """
    Generate a list of five-minute-aligned timestamps between start and end.

    Args:
        start: First timestamp
        end: Last timestamp

    Returns:
        List of datetime objects at 5-minute intervals
    """
    grid: list[datetime] = []
    current = _align_down_to_five_minutes(start)
    while current <= end:
        grid.append(current)
        current += FIVE_MINUTE_INTERVAL
    return grid


def _align_to_five_minutes(dt: datetime) -> datetime:
    """
    Round a datetime up to the next five-minute mark.

    Args:
        dt: Datetime to align

    Returns:
        Datetime rounded up to next 5-minute boundary
    """
    minutes = (dt.minute // 5 + 1) * 5
    if minutes >= 60:
        hours = dt.hour + 1
        minutes = 0
        return dt.replace(hour=hours % 24, minute=0, second=0, microsecond=0)
    return dt.replace(minute=minutes, second=0, microsecond=0)


def _align_down_to_five_minutes(dt: datetime) -> datetime:
    """
    Round a datetime down to the previous five-minute mark.

    Args:
        dt: Datetime to align

    Returns:
        Datetime rounded down to previous 5-minute boundary
    """
    return dt.replace(minute=(dt.minute // 5) * 5, second=0, microsecond=0)


def find_previous_record(
    records: list[StationRecord],
    target: datetime,
    window: timedelta = timedelta(minutes=5),
) -> StationRecord | None:
    """
    Find the closest record strictly before target within the window.

    Args:
        records: List of station records (should be sorted by timestamp)
        target: Target datetime
        window: Search window (default 5 minutes)

    Returns:
        The closest previous record, or None if not found
    """
    candidates = [
        r for r in records
        if target - window <= parse_record_timestamp(r.fecha, r.hora) < target
    ]
    if not candidates:
        return None
    return max(candidates, key=lambda r: parse_record_timestamp(r.fecha, r.hora))


def find_next_record(
    records: list[StationRecord],
    target: datetime,
    window: timedelta = timedelta(minutes=5),
) -> StationRecord | None:
    """
    Find the closest record strictly after target within the window.

    Args:
        records: List of station records (should be sorted by timestamp)
        target: Target datetime
        window: Search window (default 5 minutes)

    Returns:
        The closest next record, or None if not found
    """
    candidates = [
        r for r in records
        if target < parse_record_timestamp(r.fecha, r.hora) <= target + window
    ]
    if not candidates:
        return None
    return min(candidates, key=lambda r: parse_record_timestamp(r.fecha, r.hora))


def linear_interpolate(
    target: datetime,
    prev: StationRecord,
    nxt: StationRecord,
    field: str,
    decimals: int = 2,
) -> float:
    """
    Apply linear interpolation formula for a single numeric field.

    f(t) = v1 + ((t - t1) / (t2 - t1)) * (v2 - v1)

    Args:
        target: Target timestamp
        prev: Previous record
        nxt: Next record
        field: Field name to interpolate
        decimals: Decimal places for rounding

    Returns:
        Interpolated value
    """
    t = target.timestamp()
    t1 = parse_record_timestamp(prev.fecha, prev.hora).timestamp()
    t2 = parse_record_timestamp(nxt.fecha, nxt.hora).timestamp()

    v1 = getattr(prev, field)
    v2 = getattr(nxt, field)

    if not isinstance(v1, (int, float)) or not isinstance(v2, (int, float)):
        raise ValueError(f"Cannot interpolate non-numeric field: {field}")

    result = v1 + ((t - t1) / (t2 - t1)) * (v2 - v1)
    return round(result, decimals)


def select_closest_value(
    target: datetime,
    prev: StationRecord | None,
    nxt: StationRecord | None,
    field: str,
) -> float | str:
    """
    Select the value from the closest record (previous or next).

    Used for categorical fields like dir_viento_rosa.

    Args:
        target: Target timestamp
        prev: Previous record (may be None)
        nxt: Next record (may be None)
        field: Field name

    Returns:
        Value from the closest record
    """
    if prev is None and nxt is None:
        return "ND"

    if prev is None:
        return getattr(nxt, field)

    if nxt is None:
        return getattr(prev, field)

    t_target = target.timestamp()
    t_prev = parse_record_timestamp(prev.fecha, prev.hora).timestamp()
    t_next = parse_record_timestamp(nxt.fecha, nxt.hora).timestamp()

    # Choose closer
    if abs(t_target - t_prev) <= abs(t_target - t_next):
        return getattr(prev, field)
    return getattr(nxt, field)


def round_if_numeric(value: NullableFloat, decimals: int = 2) -> NullableFloat:
    """
    Round float values; pass through 'ND' strings unchanged.

    Args:
        value: Either a float or "ND"
        decimals: Decimal places

    Returns:
        Rounded float or "ND"
    """
    if isinstance(value, (int, float)):
        return round(value, decimals)
    return value  # "ND"


# =============================================================================
# Main Processing Function
# =============================================================================


def process_records(
    station_id: str,
    records: list[StationRecord],
) -> tuple[list[ProcessedRecord], int]:
    """
    Process irregular weather station data into 5-minute interval data.

    This is the main entry point for the homogenization algorithm.

    Args:
        station_id: Weather station identifier
        records: List of raw station records (irregular intervals)

    Returns:
        Tuple of (processed_records, nd_count)
    """
    if not records:
        return [], 0

    # Parse and sort records by timestamp
    parsed_records: list[tuple[datetime, StationRecord]] = []
    for record in records:
        ts = parse_record_timestamp(record.fecha, record.hora)
        parsed_records.append((ts, record))

    parsed_records.sort(key=lambda x: x[0])

    # Extract timestamps for easier processing
    timestamps = [ts for ts, _ in parsed_records]
    start_time = timestamps[0]
    end_time = timestamps[-1]

    # Generate 5-minute grid
    grid = generate_five_minute_grid(start_time, end_time)

    results: list[ProcessedRecord] = []
    nd_count = 0

    for target_ts in grid:
        # Find neighbors
        prev_record = find_previous_record(
            [r for _, r in parsed_records],
            target_ts,
        )
        next_record = find_next_record(
            [r for _, r in parsed_records],
            target_ts,
        )

        # Calculate distances
        delta_prev: float | None = None
        delta_next: float | None = None

        if prev_record:
            t_prev = parse_record_timestamp(prev_record.fecha, prev_record.hora)
            delta_prev = (target_ts - t_prev).total_seconds()

        if next_record:
            t_next = parse_record_timestamp(next_record.fecha, next_record.hora)
            delta_next = (t_next - target_ts).total_seconds()

        # Check if neighbors have data
        prev_has_data = prev_record and prev_record.has_data("temp")
        next_has_data = next_record and next_record.has_data("temp")

        # Decide method
        method = decide_method(delta_prev, delta_next, prev_has_data, next_has_data)

        # Build result record
        fecha, hora = format_datetime(target_ts)

        result_data: dict = {
            "fecha": fecha,
            "hora": hora,
            "method": method,
        }

        # Process each field
        for field in NUMERIC_FIELDS:
            if method == HomogenizationMethod.LINEAR_INTERPOLATION:
                if prev_record and next_record:
                    value = linear_interpolate(target_ts, prev_record, next_record, field)
                    result_data[field] = round_if_numeric(value)
                else:
                    result_data[field] = "ND"
                    nd_count += 1

            elif method == HomogenizationMethod.DIRECT_PREVIOUS:
                if prev_record:
                    value = getattr(prev_record, field)
                    result_data[field] = round_if_numeric(value)
                else:
                    result_data[field] = "ND"
                    nd_count += 1

            elif method == HomogenizationMethod.DIRECT_NEXT:
                if next_record:
                    value = getattr(next_record, field)
                    result_data[field] = round_if_numeric(value)
                else:
                    result_data[field] = "ND"
                    nd_count += 1

            else:  # ND
                result_data[field] = "ND"
                nd_count += 1

        # Process categorical field (dir_viento_rosa)
        if method in (
            HomogenizationMethod.LINEAR_INTERPOLATION,
            HomogenizationMethod.DIRECT_PREVIOUS,
            HomogenizationMethod.DIRECT_NEXT,
        ):
            result_data["dir_viento_rosa"] = select_closest_value(
                target_ts, prev_record, next_record, "dir_viento_rosa"
            )
        else:
            result_data["dir_viento_rosa"] = "ND"
            nd_count += 1

        results.append(ProcessedRecord(**result_data))

    return results, nd_count
