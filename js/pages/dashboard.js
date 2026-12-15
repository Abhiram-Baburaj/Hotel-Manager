initLayout('Dashboard');

let activeRoomStatus = 'ALL';

function renderDashboard() {
  const dashboardRooms = Store.get().rooms;
  const counts = {};

  for (const room of dashboardRooms) {
    counts[room.status] = (counts[room.status] ?? 0) + 1;
  }

  document.getElementById('count-dirty').textContent = counts.Dirty || 0;
  document.getElementById('count-occupied').textContent = counts.Occupied || 0;
  document.getElementById('count-clean').textContent = counts.Clean || 0;
  document.getElementById('count-inspected').textContent = counts.Inspected || 0;

  const sortMode = document.getElementById('queueSort').value;
  const rooms = dashboardRooms
    .filter(room => activeRoomStatus === 'ALL' || room.status === activeRoomStatus)
    .slice() //dont edit original data
    .sort((first, second) => sortMode === 'room-desc' //if sort mode is room-desc,sort in descending order(second-first),ascending(first-second)
      ? Number(second.number) - Number(first.number)
      : Number(first.number) - Number(second.number));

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

  document.getElementById('room-table-body').innerHTML = rooms.map(room => `
    <tr>
      <td><a href="room-detail.html?room=${room.number}"><strong>#${room.number}</strong></a></td>
      <td>${room.type}</td>
      <td>${room.checkstaff}</td>
      <td><span class="queue-status-display ${statusClass(room.status)}"><span class="queue-status-icon" style="--status-icon: url('icons/${statusIcons[room.status]}')"></span><span>${room.status}</span></span></td>
    </tr>
  `).join('') || '<tr><td colspan="4">No rooms match this filter.</td></tr>';
}

document.getElementById('roomFilters').addEventListener('click', event => {
  const button = event.target
  if (!button) return;
  activeRoomStatus = button.dataset.status;
  document.querySelectorAll('#roomFilters .filter-pill').forEach(filter => {
    filter.classList.toggle('active', filter === button); //go through all filter pills and toggle active class only if its the clicked button
  });
  renderDashboard();
});

document.getElementById('queueSort').addEventListener('change', renderDashboard);

renderDashboard();