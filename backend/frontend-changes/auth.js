// ============================================================
// AUTH.JS — now backed by the real backend API instead of
// fake localStorage accounts. Session + JWT are still cached
// in localStorage (that part is fine to keep client-side).
// ============================================================

const API_URL = 'http://localhost:8000'; // change to your deployed backend URL later

async function registerUser(payload) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Registration failed');
  setSession(data.user, data.token);
  return data.user;
}

async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) return null; // keeps old "return null on failure" behavior
  setSession(data.user, data.token);
  return data.user;
}

function setSession(user, token) {
  localStorage.setItem('rotaract_session', JSON.stringify(user));
  localStorage.setItem('rotaract_token', token);
}

function getSession() {
  const s = localStorage.getItem('rotaract_session');
  return s ? JSON.parse(s) : null;
}

function getToken() {
  return localStorage.getItem('rotaract_token');
}

function clearSession() {
  localStorage.removeItem('rotaract_session');
  localStorage.removeItem('rotaract_token');
}

function authHeaders() {
  return { 'Authorization': `Bearer ${getToken()}`, 'Content-Type': 'application/json' };
}

// ---- Registrations now come from the backend, not localStorage ----
async function getRegistrations() {
  const res = await fetch(`${API_URL}/registrations/me`, { headers: authHeaders() });
  if (!res.ok) return [];
  const rows = await res.json();
  return rows.map(r => r.event_id);
}

async function addRegistration(eventId) {
  const res = await fetch(`${API_URL}/registrations`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ event_id: eventId })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Registration failed');
  return data;
}

async function isRegistered(eventId) {
  const regs = await getRegistrations();
  return regs.includes(eventId);
}
