const NAV_ITEMS = [
  { href: 'dashboard.html', label: 'Dashboard' },
  { href: 'rooms.html', label: 'Room Status' },
  { href: 'room-detail.html', label: 'Room Inspection' },
  { href: 'tasks.html', label: 'Staff Tasks' },
  { href: 'staff.html', label: 'Staff Roster' },
  { href: 'inventory.html', label: 'Inventory' },
  { href: 'maintenance.html', label: 'Maintenance' },
  { href: 'guest-requests.html', label: 'Guest Requests' },
  { href: 'reports.html', label: 'Daily Reports' }
];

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
  const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';

  const navHtml = NAV_ITEMS.map(item => {
    const active = currentFile === item.href ? 'active' : '';
    return `<li><a href="${item.href}" class="${active}">${item.label}</a></li>`;
  }).join('');

  const shell = document.querySelector('.container');

  const topbar = document.createElement('nav');
  topbar.className = 'topbar';
  topbar.setAttribute('aria-label', 'Primary navigation');
  topbar.innerHTML = `
    <div class="topbar-header"><h2>${escapeHTML(pageTitle)}</h2></div>
    <ul class="nav-links">${navHtml}</ul>
    <div class="topbar-footer">
      <strong>${escapeHTML(user.name || 'Supervisor')}</strong>
      <button class="logout-button" type="button">Log out</button>
    </div>
  `;
  topbar.style.flexWrap = 'wrap';
  topbar.querySelector('.nav-links').style.flexWrap = 'wrap';
  shell.insertBefore(topbar, shell.firstChild);
  topbar.querySelector('.logout-button').addEventListener('click', logout);

  return user;
}

function logout() {
  sessionStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}

function escapeHTML(value) { //makes text safe to show in html
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}