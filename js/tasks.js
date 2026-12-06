/* tasks.js - Tasks data page: table, filters, sorting, add-task form */
(async () => {
  if (!renderLayout('tasks')) return;
  const $ = id => document.getElementById(id);
  let { users, projects, tasks } = await loadData();

  // ----- Fill the dropdowns -----
  const opts = (arr, fn) => arr.map(fn).join('');
  $('fStatus').innerHTML += opts(STATUSES, s => `<option>${s}</option>`);
  $('fPriority').innerHTML += opts(PRIORITIES, p => `<option>${p}</option>`);
  $('fProject').innerHTML += opts(projects, p => `<option value="${p.id}">${esc(p.name)}</option>`);
  $('mProject').innerHTML = opts(projects, p => `<option value="${p.id}">${esc(p.name)}</option>`);
  $('mAssignee').innerHTML = opts(users, u => `<option value="${esc(u.username)}">${esc(u.name)}</option>`);
  $('mPriority').innerHTML = opts(PRIORITIES, p => `<option ${p === 'Medium' ? 'selected' : ''}>${p}</option>`);
  $('mStatus').innerHTML = opts(STATUSES, s => `<option>${s}</option>`);

  // Pre-select filters from the URL (e.g. coming from a dashboard chart click)
  const params = new URLSearchParams(location.search);
  if (STATUSES.includes(params.get('status'))) $('fStatus').value = params.get('status');
  if (params.get('project')) $('fProject').value = params.get('project');

  // ----- Render the table (applies filters + sort) -----
  const PRI_ORDER = { High: 0, Medium: 1, Low: 2 };
  function render() {
    const q = $('fSearch').value.trim().toLowerCase();
    let list = tasks.filter(t =>
      (!q || t.title.toLowerCase().includes(q)) &&
      (!$('fStatus').value || t.status === $('fStatus').value) &&
      (!$('fPriority').value || t.priority === $('fPriority').value) &&
      (!$('fProject').value || t.projectId === Number($('fProject').value)));

    const sort = $('fSort').value;
    list.sort((a, b) => sort === 'priority' ? PRI_ORDER[a.priority] - PRI_ORDER[b.priority]
                      : sort === 'title' ? a.title.localeCompare(b.title)
                      : a.due.localeCompare(b.due));

    $('count').textContent = `Showing ${list.length} of ${tasks.length} tasks`;
    $('rows').innerHTML = list.length ? list.map(t => `
      <tr class="${isOverdue(t) ? 'overdue-row' : ''}">
        <td class="fw-semibold">${esc(t.title)} ${t.local ? '<span class="badge text-bg-primary ms-1">new</span>' : ''}</td>
        <td>${esc(projectName(projects, t.projectId))}</td>
        <td>${esc(userName(users, t.assignee))}</td>
        <td>${priorityBadge(t.priority)}</td>
        <td>${statusBadge(t.status)}</td>
        <td class="${isOverdue(t) ? 'text-danger fw-semibold' : ''}">${fmtDate(t.due)}</td>
        <td class="text-end">${t.local ? `<button class="btn btn-sm btn-outline-danger" data-del="${esc(t.id)}" aria-label="Delete task"><i class="bi bi-trash"></i></button>` : ''}</td>
      </tr>`).join('')
      : '<tr><td colspan="7" class="text-center text-muted py-4">No tasks match your filters.</td></tr>';
  }
  ['fSearch', 'fStatus', 'fPriority', 'fProject', 'fSort'].forEach(id => $(id).addEventListener('input', render));

  // ----- Add task (saved in localStorage) -----
  $('taskForm').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
    const extra = readLocal(LS_TASKS);
    const task = {
      id: 'L' + Date.now(), title: $('mTitle').value.trim(), projectId: Number($('mProject').value),
      assignee: $('mAssignee').value, priority: $('mPriority').value, status: $('mStatus').value, due: $('mDue').value
    };
    extra.push(task);
    localStorage.setItem(LS_TASKS, JSON.stringify(extra));
    tasks.push({ ...task, local: true });
    form.reset(); form.classList.remove('was-validated');
    bootstrap.Modal.getInstance($('taskModal')).hide();
    render();
  });

  // ----- Delete a task you added -----
  $('rows').addEventListener('click', e => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const id = btn.dataset.del;
    localStorage.setItem(LS_TASKS, JSON.stringify(readLocal(LS_TASKS).filter(t => t.id !== id)));
    tasks = tasks.filter(t => String(t.id) !== id);
    render();
  });

  // ----- Reset demo data -----
  $('resetBtn').addEventListener('click', () => {
    if (!confirm('Remove all tasks you added?')) return;
    localStorage.removeItem(LS_TASKS);
    tasks = tasks.filter(t => !t.local);
    render();
  });

  render();
})();
