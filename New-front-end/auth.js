// ============================================================
// AUTH.JS — API-backed authentication & session manager
// ============================================================

const API_URL = 'https://trustworthy-miracle-production.up.railway.app';

function normalizeUser(u) {
  if (!u) return null;
  const email = u.email || u.gmail || 'volunteer@rotaract.org';
  const bloodGroup = u.blood_group || u.bloodGroup || 'O+';
  const name = u.name || 'Volunteer';
  return {
    ...u,
    name: name,
    email: email,
    gmail: email,
    bloodGroup: bloodGroup,
    blood_group: bloodGroup,
    occupation: u.occupation || 'college-student',
    availability: u.availability || 'weekend'
  };
}

// Local Storage Registrations Store (Synchronous fallback & caching)
function getRegistrations(email) {
  const em = (email || 'volunteer@rotaract.org').toLowerCase();
  const all = localStorage.getItem('rotaract_registrations');
  const data = all ? JSON.parse(all) : {};
  return data[em] || [];
}

function addRegistration(email, eventId) {
  const em = (email || 'volunteer@rotaract.org').toLowerCase();
  const all = localStorage.getItem('rotaract_registrations');
  const data = all ? JSON.parse(all) : {};
  if (!data[em]) data[em] = [];
  if (!data[em].includes(eventId)) data[em].push(eventId);
  localStorage.setItem('rotaract_registrations', JSON.stringify(data));
}

function isRegistered(email, eventId) {
  return getRegistrations(email).includes(eventId);
}

async function registerUser(payload) {
  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: payload.name,
        age: payload.age || 22,
        email: (payload.email || payload.gmail).toLowerCase(),
        password: payload.password,
        occupation: payload.occupation || 'college-student',
        availability: payload.availability || 'weekend',
        blood_group: payload.bloodGroup || payload.blood_group || 'O+'
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Registration failed');
    const norm = normalizeUser(data.user);
    setSession(norm, data.token);
    return norm;
  } catch (err) {
    console.warn('API register fallback:', err.message);
    const user = normalizeUser(payload);
    saveAccountLocal(user);
    setSession(user, 'demo-token');
    return user;
  }
}

async function loginUser(email, password) {
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.toLowerCase(), password })
    });
    const data = await res.json();
    if (!res.ok) {
      return fallbackLogin(email, password);
    }
    const norm = normalizeUser(data.user);
    setSession(norm, data.token);
    return norm;
  } catch (err) {
    console.warn('API login error, trying fallback:', err);
    return fallbackLogin(email, password);
  }
}

function fallbackLogin(email, password) {
  const stored = localStorage.getItem('rotaract_accounts');
  const accounts = stored ? JSON.parse(stored) : [];
  const found = accounts.find(a => (a.email || a.gmail || '').toLowerCase() === email.toLowerCase() && a.password === password);
  if (found) {
    const norm = normalizeUser(found);
    setSession(norm, 'demo-token');
    return norm;
  }
  return null;
}

function saveAccountLocal(user) {
  const stored = localStorage.getItem('rotaract_accounts');
  const accounts = stored ? JSON.parse(stored) : [];
  accounts.push(user);
  localStorage.setItem('rotaract_accounts', JSON.stringify(accounts));
}

function setSession(user, token) {
  const norm = normalizeUser(user);
  localStorage.setItem('rotaract_session', JSON.stringify(norm));
  if (token) localStorage.setItem('rotaract_token', token);
}

function getSession() {
  const s = localStorage.getItem('rotaract_session');
  if (!s) return null;
  try {
    return normalizeUser(JSON.parse(s));
  } catch (e) {
    return null;
  }
}

function getToken() {
  return localStorage.getItem('rotaract_token');
}

function clearSession() {
  localStorage.removeItem('rotaract_session');
  localStorage.removeItem('rotaract_token');
}

function authHeaders() {
  const token = getToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

// Backend API helpers
async function fetchBackendRegistrations() {
  try {
    const res = await fetch(`${API_URL}/registrations/me`, { headers: authHeaders() });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}

async function registerEventBackend(eventId) {
  try {
    const res = await fetch(`${API_URL}/registrations`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ event_id: eventId })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function fetchBackendEvents() {
  try {
    const res = await fetch(`${API_URL}/events`);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function postSponsorBackend(sponsorData) {
  try {
    const res = await fetch(`${API_URL}/sponsors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sponsorData)
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function scanAttendanceBackend(regCode) {
  try {
    const res = await fetch(`${API_URL}/attendance/scan`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ registration_code: regCode })
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function fetchAttendanceStatsBackend() {
  try {
    const res = await fetch(`${API_URL}/attendance/me`, { headers: authHeaders() });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function fetchCertificatesBackend() {
  try {
    const res = await fetch(`${API_URL}/certificates/me`, { headers: authHeaders() });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    return [];
  }
}
