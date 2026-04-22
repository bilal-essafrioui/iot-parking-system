const BASE_URL = "http://localhost:3000";

export async function getStatus() {
  const res = await fetch(`${BASE_URL}/api/parking/status`);
  if (!res.ok) throw new Error("API error");
  return res.json();
}

export async function getHistory() {
  const res = await fetch(`${BASE_URL}/api/parking/history`);
  if (!res.ok) throw new Error("API error");
  return res.json();
}