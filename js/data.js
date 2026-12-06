/* ==========================================================
   data.js - Data layer
   Reads datasets from the JSON files in /data using fetch().
   Tasks/users added through the UI are kept in localStorage
   and merged on top of the JSON data (demo "persistence").
   ========================================================== */

const STATUSES = ['To Do', 'In Progress', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUS_COLORS = { 'To Do': '#94a3b8', 'In Progress': '#f59e0b', 'Done': '#10b981' };
const LS_TASKS = 'tt_extra_tasks';
const LS_USERS = 'tt_extra_users';

/** Fetch one JSON file. Relative paths work on GitHub Pages sub-folders. */
async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error('Could not load ' + path + ' (HTTP ' + res.status + ')');
  return res.json();
}

/** Safe localStorage read (returns [] if empty/corrupt). */
function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
}

/** Load users, projects and tasks together. */
async function loadData() {
  try {
    const [users, projects, tasks] = await Promise.all([
      loadJSON('data/users.json'), loadJSON('data/projects.json'), loadJSON('data/tasks.json')
    ]);
    const extraTasks = readLocal(LS_TASKS).map(t => ({ ...t, local: true }));
    return { users: [...users, ...readLocal(LS_USERS)], projects, tasks: [...tasks, ...extraTasks] };
  } catch (err) {
    showFatalError(err);
    throw err;
  }
}

/** Friendly message when fetch() is blocked (e.g. page opened as file://). */
function showFatalError(err) {
  const box = document.createElement('div');
  box.className = 'alert alert-danger m-3';
  box.innerHTML = '<strong>Data could not be loaded.</strong> ' +
    'Open the site via the GitHub Pages link, or run it with a local server ' +
    '(e.g. VS Code "Live Server"). Opening the file directly (file://) blocks reading JSON in Chrome.' +
    '<br><small></small>';
  box.querySelector('small').textContent = err.message;
  document.body.prepend(box);
}

/* ---------- Small helpers used by several pages ---------- */

/** Escape text before inserting into HTML (prevents HTML injection). */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function todayISO() { return new Date().toISOString().slice(0, 10); }
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
function isOverdue(t) { return t.status !== 'Done' && t.due && t.due < todayISO(); }
function statusBadge(s) {
  const cls = { 'To Do': 'text-bg-secondary', 'In Progress': 'text-bg-warning', 'Done': 'text-bg-success' }[s] || 'text-bg-light';
  return `<span class="badge ${cls}">${esc(s)}</span>`;
}
function priorityBadge(p) {
  const cls = { Low: 'text-bg-light border', Medium: 'text-bg-info', High: 'text-bg-danger' }[p] || 'text-bg-light';
  return `<span class="badge ${cls}">${esc(p)}</span>`;
}
function initials(name) {
  return String(name).split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
}
/** Look-up helpers */
function userName(users, username) { const u = users.find(x => x.username === username); return u ? u.name : username; }
function projectName(projects, id) { const p = projects.find(x => x.id === Number(id)); return p ? p.name : '—'; }
