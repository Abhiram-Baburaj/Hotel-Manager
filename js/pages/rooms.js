initLayout('Room Status');

const roomGrid = document.getElementById('roomGrid');
const roomSearch = document.getElementById('searchRoom');
const statusFilter = document.getElementById('filterStatus');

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
        <span class="status-${room.status.toLowerCase()}">${room.status}</span>
      </div>
      <p class="room-meta">Floor ${room.floor} &bull; ${room.type}</p>
      <p class="room-assignee">Attendant: <strong>${room.checkstaff}</strong></p>
      <p class="room-notes">${escapeHTML(room.notes)}</p>
      <div class="room-actions">
        <select class="sm" data-room-status="${room.number}">
          <option value="">Change status</option>
          ${['Clean', 'Dirty', 'Occupied', 'Inspected', 'Out-of-Order'].map(status => `<option value="${status}">${status}</option>`).join('')}
        </select>
      </div>
    </article>
  `).join('') || '<p class="empty-state">No rooms match your search.</p>';
}

roomSearch.addEventListener('input', renderRooms);
statusFilter.addEventListener('change', renderRooms);
roomGrid.addEventListener('change', event => {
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