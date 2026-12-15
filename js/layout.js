const NAV_ITEMS = [
  { href: 'dashboard.html', label: 'Dashboard' },
  { href: 'rooms.html', label: 'Room Status' },
  { href: 'room-detail.html', label: 'Room Inspection' },
  { href: 'tasks.html', label: 'Staff Tasks' },
  { href: 'staff.html', label: 'Staff Roster' },
  { href: 'inventory.html', label: 'Inventory' },
  { href: 'maintenance.html', label: 'Maintenance' },
  { href: 'guest-requests.html', label: 'Guest Requests' },
  { href: 'reports.html', label: 'Daily Reports' },
  { href: 'credits.html', label: 'Credits' }
];

function setMobileMenuState(menuToggle, navLinks, isOpen) {
  if (!menuToggle || !navLinks) return;
  navLinks.classList.toggle('is-open', isOpen);
  menuToggle.title = isOpen ? 'Close navigation menu' : 'Open navigation menu';
}

function bindMobileMenu(topbar, menuToggle, navLinks) {
  if (!topbar || !menuToggle || !navLinks) return;

  setMobileMenuState(menuToggle, navLinks, false);

  menuToggle.addEventListener('click', event => {
    event.stopPropagation();
    const nextState = !navLinks.classList.contains('is-open');
    setMobileMenuState(menuToggle, navLinks, nextState);
  });

  navLinks.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    setMobileMenuState(menuToggle, navLinks, false);
  });

  document.addEventListener('click', event => {
    if (!navLinks.classList.contains('is-open')) return;
    if (topbar.contains(event.target)) return;
    setMobileMenuState(menuToggle, navLinks, false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!navLinks.classList.contains('is-open')) return;
    setMobileMenuState(menuToggle, navLinks, false);
    menuToggle.focus();
  });
}

function initLayout(pageTitle) {
  const userStr = sessionStorage.getItem('currentUser');
  if (!userStr) {
    window.location.replace('index.html');
    return null;
  }

  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    sessionStorage.removeItem('currentUser');
    window.location.replace('index.html');
    return null;
  }

  const shell = document.querySelector('.container');
  if (!shell) {
    return null;
  }

  const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';
  const navHtml = NAV_ITEMS.map(item => {
    const activeClass = currentFile === item.href ? ' class="active"' : '';
    return `<li><a href="${escapeHTML(item.href)}"${activeClass}>${escapeHTML(item.label)}</a></li>`;
  }).join('');

  const topbar = document.createElement('nav');
  topbar.className = 'topbar';
  topbar.innerHTML = `
    <div class="topbar-header"><h2>${escapeHTML(pageTitle)}</h2></div>
    <ul class="nav-links" id="primary-nav-links">${navHtml}</ul>
    <div class="topbar-footer">
      <button class="mobile-menu-toggle" type="button" title="Open navigation menu">
        <span class="menu-icon"></span>
      </button>
      <strong>${escapeHTML(user.name || 'Supervisor')}</strong>
      <button class="logout-button" type="button">Log out</button>
    </div>
  `;

  topbar.style.flexWrap = 'wrap';
  const navLinks = topbar.querySelector('.nav-links');
  if (navLinks) {
    navLinks.style.flexWrap = 'wrap';
  }

  shell.insertBefore(topbar, shell.firstChild);

  const logoutButton = topbar.querySelector('.logout-button');
  if (logoutButton) {
    logoutButton.addEventListener('click', logout);
  }

  const menuToggle = topbar.querySelector('.mobile-menu-toggle');
  bindMobileMenu(topbar, menuToggle, navLinks);

  return user;
}

function logout() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}