/* team.js - Team data page: members with workload (passwords are never shown) */
(async () => {
  if (!renderLayout('team')) return;
  const { users, tasks } = await loadData();
  document.getElementById('rows').innerHTML = users.map(u => {
    const mine = tasks.filter(t => t.assignee === u.username);
    return `<tr>
      <td><div class="d-flex align-items-center gap-2"><span class="avatar-lg">${esc(initials(u.name))}</span>
        <div><div class="fw-semibold">${esc(u.name)}</div><div class="small text-muted">@${esc(u.username)}</div></div></div></td>
      <td>${esc(u.role || '—')}</td><td>${esc(u.email || '—')}</td>
      <td class="text-center">${mine.length}</td>
      <td class="text-center">${mine.filter(t => t.status === 'Done').length}</td></tr>`;
  }).join('');
})();
