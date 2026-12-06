/* ==========================================================
   layout.js - Shared navigation bar + footer.
   Every inner page calls renderLayout('<page key>') so the
   menu and footer stay identical across the whole site.
   ========================================================== */

const NAV_ITEMS = [
  { key: 'dashboard', href: 'dashboard.html', label: 'Dashboard', icon: 'bi-speedometer2' },
  { key: 'tasks',     href: 'tasks.html',     label: 'Tasks',     icon: 'bi-list-check' },
  { key: 'projects',  href: 'projects.html',  label: 'Projects',  icon: 'bi-folder2-open' },
  { key: 'team',      href: 'team.html',      label: 'Team',      icon: 'bi-people' }
];

function renderLayout(activeKey) {
  const user = requireAuth();
  if (!user) return null;

  const links = NAV_ITEMS.map(i =>
    `<li class="nav-item"><a class="nav-link ${i.key === activeKey ? 'active' : ''}" href="${i.href}"
       ${i.key === activeKey ? 'aria-current="page"' : ''}><i class="bi ${i.icon} me-1"></i>${i.label}</a></li>`).join('');

  document.getElementById('app-nav').innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
      <div class="container">
        <a class="navbar-brand fw-bold" href="dashboard.html"><i class="bi bi-check2-square me-2"></i>TaskTrack</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
                aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">${links}</ul>
          <div class="dropdown">
            <button class="btn btn-outline-light btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
              <span class="avatar-sm me-1">${esc(initials(user.name))}</span>${esc(user.name)}
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><span class="dropdown-item-text small text-muted">${esc(user.role || '')}</span></li>
              <li><hr class="dropdown-divider"></li>
              <li><button class="dropdown-item" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
            </ul>
          </div>
        </div>
      </div>
    </nav>`;
  document.getElementById('logoutBtn').addEventListener('click', logout);

  document.getElementById('app-footer').innerHTML = `
    <footer class="app-footer mt-5 pt-4 pb-3">
      <div class="container">
        <div class="row gy-3">
          <div class="col-md-5">
            <h2 class="h6 text-white"><i class="bi bi-check2-square me-2"></i>TaskTrack</h2>
            <p class="small mb-0">A task progress tracker prototype built for IMS566 Advanced Web Design
              Development and Content Management.</p>
          </div>
          <div class="col-6 col-md-3">
            <h2 class="h6 text-white">Pages</h2>
            <ul class="list-unstyled small mb-0">
              ${NAV_ITEMS.map(i => `<li><a href="${i.href}">${i.label}</a></li>`).join('')}
            </ul>
          </div>
          <div class="col-6 col-md-4">
            <h2 class="h6 text-white">Built with</h2>
            <p class="small mb-0">HTML5, CSS3, JavaScript, Bootstrap 5, Chart.js</p>
          </div>
        </div>
        <hr class="border-secondary">
        <p class="small text-center mb-0">&copy; ${new Date().getFullYear()} TaskTrack &middot; IMS566 Individual Project &middot; Demo data only</p>
      </div>
    </footer>`;
  return user;
}
