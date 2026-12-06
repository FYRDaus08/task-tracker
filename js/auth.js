/* ==========================================================
   auth.js - Simulated authentication (no database).
   Credentials are read from data/users.json (hardcoded demo
   accounts). Registered accounts live in localStorage only.
   The logged-in user is stored in sessionStorage.
   NOTE: this is a front-end demo; it is NOT real security.
   ========================================================== */

const SESSION_KEY = 'tt_user';

function currentUser() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
}

/** Page guard: send visitors to the login page if not logged in. */
function requireAuth() {
  const u = currentUser();
  if (!u) { location.replace('index.html'); return null; }
  return u;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  location.href = 'index.html';
}

/** Try to log in. Returns { ok:true } or { ok:false, error:'...' } */
async function login(username, password) {
  const users = await fetchUsers();
  const user = users.find(u => u.password && u.username.toLowerCase() === username.trim().toLowerCase());
  if (!user) return { ok: false, field: 'username', error: 'Username not found.' };
  if (user.password !== password) return { ok: false, field: 'password', error: 'Incorrect password. Please try again.' };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username, name: user.name, role: user.role }));
  return { ok: true };
}

/** Register a new demo account (saved in this browser only). */
async function register({ name, username, password, confirm }) {
  if (name.trim().length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return { ok: false, error: 'Username must be 3-20 letters, numbers or underscores.' };
  if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
  if (password !== confirm) return { ok: false, error: 'Passwords do not match.' };
  const users = await fetchUsers();
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase()))
    return { ok: false, error: 'That username is already taken.' };
  const extra = readLocal(LS_USERS);
  extra.push({ username, password, name: name.trim(), role: 'Student', email: '' });
  localStorage.setItem(LS_USERS, JSON.stringify(extra));
  return { ok: true };
}

async function fetchUsers() {
  const base = await loadJSON('data/users.json');
  return [...base, ...readLocal(LS_USERS)];
}
