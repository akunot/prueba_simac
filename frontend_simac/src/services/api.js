const API_BASE_URL = '';

async function parseApiResponse(response) {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }
  return response.json();
}

export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return parseApiResponse(response);
}

export async function checkDatabaseHealth() {
  const response = await fetch(`${API_BASE_URL}/health/db`);
  return parseApiResponse(response);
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
  return parseApiResponse(response);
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
  return parseApiResponse(response);
}