initLayout('Room Status');

const roomGrid = document.getElementById('roomGrid');
const roomSearch = document.getElementById('searchRoom');
const statusFilter = document.getElementById('filterStatus');
const roomForm = document.getElementById('roomForm');
const statusIcons = {
  Clean: 'clean.png',
  Dirty: 'dirty.png',
  Occupied: 'occupied.png',
  Inspected: 'inspected.png',
  'Out-of-Order': 'out-of-order.png'
};

const statusClass = status => status === 'Occupied'
  ? 'status-progress'
  : `status-${status.toLowerCase().replaceAll(' ', '-')}`;

function renderRooms() {
  const db = Store.get();
  const query = roomSearch.value.trim().toLowerCase();
  const filter = statusFilter.value;
  const rooms = db.rooms.filter(room =>
    room.number.toLowerCase().includes(query) && (filter === 'ALL' || room.status === filter)
  );

  roomGrid.innerHTML = rooms.map(room => `
    <article class="card room-card">
      <div class="room-card-heading">
        <strong>Room ${escapeHTML(room.number)}</strong>
        <span class="room-status-display ${statusClass(room.status)}">
          ${statusIcons[room.status]
            ? `<span class="status-icon" style="--status-icon: url('icons/${statusIcons[room.status]}')"></span>`
            : ''}
          ${room.status}
        </span>
      </div>
      <p class="room-meta">Floor ${room.floor} &bull; ${room.type}</p>
      <label class="room-assignee">
        Attendant:
        <select class="room-attendant-select" data-room-attendant="${escapeHTML(room.number)}">
          <option value="Unassigned" ${room.checkstaff === 'Unassigned' ? 'selected' : ''}>Unassigned</option>
          ${db.staff.map(member => `<option value="${escapeHTML(member.name)}" ${room.checkstaff === member.name ? 'selected' : ''}>${escapeHTML(member.name)}</option>`).join('')}
        </select>
      </label>
      <p class="room-notes">Note: ${escapeHTML(room.notes)}</p>
      <div class="room-actions">
        <select class="sm" data-room-status="${room.number}">
          <option value="">Change status</option>
          ${['Clean', 'Dirty', 'Occupied', 'Inspected', 'Out-of-Order'].map(status => `<option value="${status}">${status}</option>`).join('')}
        </select>
        <button class="icon-button danger" type="button" data-delete-room="${escapeHTML(room.number)}" title="Delete room ${escapeHTML(room.number)}">
          <span class="delete-icon"></span>
        </button>
      </div>
    </article>
  `).join('') || '<p class="empty-state">No rooms match your search.</p>';
}

roomSearch.addEventListener('input', renderRooms);
statusFilter.addEventListener('change', renderRooms);
roomForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  const number = document.getElementById('newRoomNumber').value.trim();
  if (db.rooms.some(room => room.number === number)) {
    window.alert('That room number already exists.');
    return;
  }
  const status = document.getElementById('newRoomStatus').value;
  db.rooms.push({
    number,
    floor: Number(document.getElementById('newRoomFloor').value),
    type: document.getElementById('newRoomType').value,
    status,
    checkstaff: 'Unassigned',
    notes: '',
    checklist: ['Clean', 'Inspected'].includes(status) ? [true, true, true, true] : [false, false, false, false]
  });
  Store.save(db);
  roomForm.reset();
  renderRooms();
});
roomGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-delete-room]');
  if (!button || !window.confirm(`Delete room ${button.dataset.deleteRoom}?`)) return;
  const db = Store.get();
  db.rooms = db.rooms.filter(room => room.number !== button.dataset.deleteRoom);
  Store.save(db);
  renderRooms();
});
roomGrid.addEventListener('change', event => {
  const attendantSelect = event.target.closest('[data-room-attendant]');
  if (attendantSelect) {
    const db = Store.get();
    const room = db.rooms.find(item => item.number === attendantSelect.dataset.roomAttendant);
    if (!room) return;
    room.checkstaff = attendantSelect.value;
    Store.save(db);
    renderRooms();
    return;
  }

  const select = event.target.closest('[data-room-status]');
  if (!select || !select.value) return;
  const db = Store.get();
  const room = db.rooms.find(item => item.number === select.dataset.roomStatus);
  if (!room) return;// If no room is found, do nothing
  room.status = select.value;
  Store.save(db);
  renderRooms();
});

renderRooms();