const API_BASE_URL = '';

export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.json();
}

export async function checkDatabaseHealth() {
  const response = await fetch(`${API_BASE_URL}/health/db`);
  return response.json();
}

export async function getHistory(limit = 10, offset = 0, stationId = null) {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
  });
  if (stationId) {
    params.append('station_id', stationId);
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/history?${params}`);
  return response.json();
}

export async function homogenizeData(stationId, records) {
  const response = await fetch(`${API_BASE_URL}/api/v1/homogenize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      station_id: stationId,
      records: records,
    }),
  });
  return response.json();
}