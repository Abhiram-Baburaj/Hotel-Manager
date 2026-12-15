initLayout('Maintenance Requests');

const maintenanceForm = document.getElementById('maintForm');
const maintenanceTable = document.getElementById('maintTable');
const maintenanceRoom = document.getElementById('maintRoom');
const clearResolvedIssues = document.getElementById('clearResolvedIssues');

function populateMaintenanceRooms() {
  maintenanceRoom.innerHTML = Store.get().rooms.map(room =>
    `<option value="${escapeHTML(room.number)}">Room ${escapeHTML(room.number)}</option>`
  ).join('');
}

function renderMaintenance() {
  const db = Store.get();
  maintenanceTable.innerHTML = db.maintenance.map(ticket => `
    <tr>
      <td><strong>Room ${escapeHTML(ticket.room)}</strong></td>
      <td>${escapeHTML(ticket.issue)}</td>
      <td><span class="badge ${escapeHTML(ticket.severity)}">${escapeHTML(ticket.severity)}</span></td>
      <td>${escapeHTML(ticket.reportedAt)}</td>
      <td><span class="badge ${escapeHTML(ticket.status)}">${escapeHTML(ticket.status)}</span></td>
      <td>${ticket.status === 'Open' ? `<button class="sm" type="button" data-resolve-ticket="${escapeHTML(ticket.id)}">Mark resolved</button>` : 'Resolved'}</td>
      <td style="text-align: center;"><button class="icon-button danger" type="button" data-delete-ticket="${escapeHTML(ticket.id)}" title="Delete issue">
        <span class="delete-icon"></span>
      </button></td>
    </tr>
  `).join('') || '<tr><td colspan="7">No maintenance issues have been reported.</td></tr>';
}

maintenanceForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  const roomNumber = maintenanceRoom.value;
  const importance = document.getElementById('maintImportance').value;
  db.maintenance.unshift({
    id: `M${Date.now()}`,
    room: roomNumber,
    issue: document.getElementById('maintIssue').value.trim(),
    severity: importance,
    status: 'Open',
    reportedAt: new Date().toLocaleString()
  });
  if (importance === 'Urgent') {
    const room = db.rooms.find(item => item.number === roomNumber);
    if (room) {room.status = 'Out-of-Order'};
  }
  Store.save(db);
  maintenanceForm.reset();
  renderMaintenance();
});

maintenanceTable.addEventListener('click', event => {
  const deleteButton = event.target.closest('[data-delete-ticket]');
  if (deleteButton) {
    const db = Store.get();
    const ticket = db.maintenance.find(item => item.id === deleteButton.dataset.deleteTicket);
    if (!ticket || !window.confirm(`Delete the maintenance issue for room ${ticket.room}?`)) return;
    db.maintenance = db.maintenance.filter(item => item.id !== ticket.id);
    Store.save(db);
    renderMaintenance();
    return;
  }
  const button = event.target.closest('[data-resolve-ticket]');
  if (!button) return;
  const db = Store.get();
  const ticket = db.maintenance.find(item => item.id === button.dataset.resolveTicket);
  if (!ticket) return;
  ticket.status = 'Resolved';
  const room = db.rooms.find(item => item.number === ticket.room);
  if (room && room.status === 'Out-of-Order') room.status = 'Dirty';
  Store.save(db);
  renderMaintenance();
});

clearResolvedIssues.addEventListener('click', () => {
  const db = Store.get();
  const resolvedCount = db.maintenance.filter(ticket => ticket.status === 'Resolved').length;
  if (!resolvedCount || !window.confirm(`Clear all ${resolvedCount} resolved issue${resolvedCount === 1 ? '' : 's'}?`)) return;
  db.maintenance = db.maintenance.filter(ticket => ticket.status !== 'Resolved');
  Store.save(db);
  renderMaintenance();
});

populateMaintenanceRooms();
renderMaintenance();