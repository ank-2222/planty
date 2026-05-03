const BASE = '/api';

export async function fetchLatest() {
  const r = await fetch(`${BASE}/data/latest`);
  if (!r.ok) throw new Error('Failed to fetch sensor data');
  return r.json();
}

export async function sendChat(sessionId, message) {
  const r = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message }),
  });
  if (!r.ok) throw new Error('Chat request failed');
  return r.json();
}

export async function fetchHistory(sessionId) {
  const r = await fetch(`${BASE}/chat/history/${sessionId}`);
  if (!r.ok) throw new Error('Failed to fetch history');
  return r.json();
}
