/* dashboard.js - Summary tiles, charts and upcoming deadlines */
(async () => {
  const user = renderLayout('dashboard');
  if (!user) return;
  document.getElementById('greeting').textContent = 'Welcome back, ' + user.name.split(' ')[0] + '!';

  const { users, projects, tasks } = await loadData();

  // ----- Numbers -----
  const count = s => tasks.filter(t => t.status === s).length;
  const total = tasks.length, done = count('Done');
  const pct = total ? Math.round(done / total * 100) : 0;
  const overdue = tasks.filter(isOverdue).length;

  const tiles = [
    { label: 'Total tasks',   value: total,        icon: 'bi-collection',        color: 'primary' },
    { label: 'Completed',     value: pct + '%',    icon: 'bi-check-circle',      color: 'success' },
    { label: 'In progress',   value: count('In Progress'), icon: 'bi-hourglass-split', color: 'warning' },
    { label: 'Overdue',       value: overdue,      icon: 'bi-exclamation-triangle', color: 'danger' }
  ];
  document.getElementById('stats').innerHTML = tiles.map(t => `
    <div class="col-6 col-lg-3"><div class="card stat-card h-100"><div class="card-body d-flex align-items-center gap-3">
      <div class="stat-icon bg-${t.color}-subtle text-${t.color}"><i class="bi ${t.icon}"></i></div>
      <div><div class="stat-value">${t.value}</div><div class="small text-muted">${t.label}</div></div>
    </div></div></div>`).join('');

  // ----- Doughnut: tasks by status (click a slice -> filtered Tasks page) -----
  new Chart(document.getElementById('statusChart'), {
    type: 'doughnut',
    data: { labels: STATUSES, datasets: [{ data: STATUSES.map(count), backgroundColor: STATUSES.map(s => STATUS_COLORS[s]), borderWidth: 2 }] },
    options: {
      maintainAspectRatio: false, cutout: '62%',
      plugins: { legend: { position: 'bottom' } },
      onClick: (evt, els) => { if (els.length) location.href = 'tasks.html?status=' + encodeURIComponent(STATUSES[els[0].index]); },
      onHover: (evt, els) => { evt.native.target.style.cursor = els.length ? 'pointer' : 'default'; }
    }
  });

  // ----- Stacked horizontal bar: tasks per project, split by status -----
  new Chart(document.getElementById('projectChart'), {
    type: 'bar',
    data: {
      labels: projects.map(p => p.name),
      datasets: STATUSES.map(s => ({
        label: s, backgroundColor: STATUS_COLORS[s],
        data: projects.map(p => tasks.filter(t => t.projectId === p.id && t.status === s).length)
      }))
    },
    options: {
      indexAxis: 'y', maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: { x: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Number of tasks' } }, y: { stacked: true } }
    }
  });

  // ----- Upcoming deadlines: next 5 unfinished tasks by due date -----
  const upcoming = tasks.filter(t => t.status !== 'Done').sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  document.getElementById('dueList').innerHTML = upcoming.length ? upcoming.map(t => `
    <div class="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0">
      <div><div class="fw-semibold">${esc(t.title)}</div>
        <div class="small text-muted">${esc(projectName(projects, t.projectId))} &middot; ${esc(userName(users, t.assignee))}</div></div>
      <div class="text-end">${priorityBadge(t.priority)}
        <span class="ms-2 small ${isOverdue(t) ? 'text-danger fw-semibold' : 'text-muted'}">${isOverdue(t) ? 'Overdue: ' : ''}${fmtDate(t.due)}</span></div>
    </div>`).join('') : '<p class="text-muted mb-0">All tasks are done. Great work!</p>';
})();
