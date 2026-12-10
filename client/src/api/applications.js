const BASE_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/applications`;

// One helper for every request: sends JSON, turns backend errors into readable messages
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const details = data.errors ? data.errors.join(', ') : data.message;
    throw new Error(details || `Request failed (${res.status})`);
  }
  return data;
}

export const getApplications = (status) =>
  request(status ? `${BASE_URL}?status=${encodeURIComponent(status)}` : BASE_URL);

export const getStats = () => request(`${BASE_URL}/stats`);

export const createApplication = (data) =>
  request(BASE_URL, { method: 'POST', body: JSON.stringify(data) });

export const updateApplication = (id, data) =>
  request(`${BASE_URL}/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteApplication = (id) =>
  request(`${BASE_URL}/${id}`, { method: 'DELETE' });