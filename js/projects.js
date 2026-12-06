/* projects.js - Projects data page: cards + schedule table */
(async () => {
  if (!renderLayout('projects')) return;
  const { users, projects, tasks } = await loadData();

  // Work out progress for each project from its tasks
  const stats = projects.map(p => {
    const mine = tasks.filter(t => t.projectId === p.id);
    const done = mine.filter(t => t.status === 'Done').length;
    return { ...p, total: mine.length, done, pct: mine.length ? Math.round(done / mine.length * 100) : 0 };
  });

  const barColor = pct => pct === 100 ? 'bg-success' : pct >= 50 ? 'bg-primary' : 'bg-warning';

  document.getElementById('grid').innerHTML = stats.map(p => `
    <div class="col-md-6 col-xl-3"><article class="card h-100 hover-lift"><div class="card-body d-flex flex-column">
      <h2 class="h6">${esc(p.name)}</h2>
      <p class="small text-muted flex-grow-1">${esc(p.description)}</p>
      <div class="progress mb-1" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar ${barColor(p.pct)}" style="width:${p.pct}%"></div></div>
      <div class="small d-flex justify-content-between"><span>${p.done}/${p.total} tasks done</span><strong>${p.pct}%</strong></div>
      <a class="btn btn-sm btn-outline-primary mt-3" href="tasks.html?project=${p.id}">View tasks</a>
    </div></article></div>`).join('');

  document.getElementById('rows').innerHTML = stats.map(p => `
    <tr><td class="fw-semibold">${esc(p.name)}</td><td>${esc(userName(users, p.owner))}</td>
    <td>${fmtDate(p.start)}</td><td>${fmtDate(p.end)}</td><td>${p.done}/${p.total}</td></tr>`).join('');
})();
