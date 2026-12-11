initLayout('Guest Requests');

const requestForm = document.getElementById('reqForm');
const requestTable = document.getElementById('reqTable');
const requestRoom = document.getElementById('reqRoom');
const requestStaff = document.getElementById('reqStaff');

function populateRequestOptions() {
  const db = Store.get();
  requestRoom.innerHTML = db.rooms.map(room =>
    `<option value="${escapeHTML(room.number)}">Room ${escapeHTML(room.number)}</option>`
  ).join('');
  requestStaff.innerHTML = db.staff.map(member =>
    `<option value="${escapeHTML(member.name)}">${escapeHTML(member.name)}</option>`
  ).join('');
}

function renderRequests() {
  const db = Store.get();
  requestTable.innerHTML = db.guestRequests.map(request => `
    <tr>
      <td><strong>Room ${request.room}</strong></td>
      <td>${escapeHTML(request.item)}</td>
      <td><span class="badge ${request.priority}">${escapeHTML(request.priority)}</span></td>
      <td>${request.checkstaff}</td>
      <td>${escapeHTML(request.time)}</td>
      <td><span class="badge ${escapeHTML(request.status)}">${escapeHTML(request.status)}</span></td>
      <td>${request.status === 'Pending' ? `<button class="sm" type="button" data-complete-request="${escapeHTML(request.id)}">Complete</button>` : 'Delivered'}</td>
    </tr>
  `).join('') || '<tr><td colspan="7">No guest requests have been logged.</td></tr>';
}

requestForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  db.guestRequests.unshift({
    id: `G${Date.now()}`,
    room: requestRoom.value,
    item: document.getElementById('reqItem').value.trim(),
    priority: document.getElementById('reqPriority').value,
    checkstaff: requestStaff.value,
    status: 'Pending',
    time: 'Just now'
  });
  Store.save(db);
  requestForm.reset();
  renderRequests();
});

requestTable.addEventListener('click', event => {
  const button = event.target.closest('[data-complete-request]');
  if (!button) return;
  const db = Store.get();
  const request = db.guestRequests.find(item => item.id === button.dataset.completeRequest);
  if (!request) return;
  request.status = 'Completed';
  Store.save(db);
  renderRequests();
});

populateRequestOptions();
renderRequests();