initLayout('Room Inspection & Profile');

const checklistLabels = [
  'Bed cleaned & fresh sheets fitted',
  'Bathroom sanitized & towels restocked',
  'Floors vacuumed & surfaces dusted',
  'Minibar checked & amenities replenished'
];
const roomSelector = document.getElementById('roomSelector');
const roomDatabase = Store.get();

roomSelector.innerHTML = roomDatabase.rooms.map(room =>
  `<option value="${escapeHTML(room.number)}">Room ${escapeHTML(room.number)} (${escapeHTML(room.type)})</option>`
).join('');
roomSelector.value = roomDatabase.rooms[0]?.number || ''; //set default selection to first room if available

function loadRoom(roomNumber) {
  const db = Store.get();
  const room = db.rooms.find(item => item.number === roomNumber);
  if (!room) return;

  const checks = checklistLabels.map((label, index) => `
    <label class="checklist-item">
      <input type="checkbox" data-check-index="${index}" ${room.checklist[index] ? 'checked' : ''}>
      <span>${label}</span>
    </label>
  `).join('');

  document.getElementById('detailCard').innerHTML = `
    <div class="room-detail-heading">
      <h3>Room ${escapeHTML(room.number)} - ${escapeHTML(room.type)} (Floor ${escapeHTML(room.floor)})</h3>
      <span class="badge ${escapeHTML(room.status)}">${escapeHTML(room.status)}</span>
    </div>
    <section class="checklist-section"><strong>Housekeeping checklist</strong>${checks}</section>
    <div class="form-row detail-actions">
      <input type="text" id="roomNotes" value="${escapeHTML(room.notes)}" placeholder="Room notes..." aria-label="Room notes">
      <button type="button" data-action="save-notes">Save notes</button>
      <button type="button" data-action="mark-inspected">Approve and inspect</button>
    </div>
  `;
}

roomSelector.addEventListener('change', () => loadRoom(roomSelector.value));
document.getElementById('detailCard').addEventListener('change', event => {
  const checkbox = event.target.closest('[data-check-index]'); //finds the checklist element
  if (!checkbox) return;
  const db = Store.get();
  const room = db.rooms.find(item => item.number === roomSelector.value);
  if (!room) return;
  room.checklist[Number(checkbox.dataset.checkIndex)] = checkbox.checked;
  Store.save(db);
});
document.getElementById('detailCard').addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const db = Store.get();
  const room = db.rooms.find(item => item.number === roomSelector.value);
  if (!room) return;

  if (action === 'save-notes') {
    room.notes = document.getElementById('roomNotes').value;
    Store.save(db);
    loadRoom(room.number);
    return;
  }

  room.checklist = checklistLabels.map(() => true);
  room.status = 'Inspected';
  Store.save(db);
  loadRoom(room.number);
});

loadRoom(roomSelector.value);
