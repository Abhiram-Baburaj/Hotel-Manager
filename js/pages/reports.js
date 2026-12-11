initLayout('Daily Shift Reports');

function renderReport() {
  const db = Store.get();
  const roomTotal = db.rooms.length;
  const completedTasks = db.tasks.filter(task => task.status === 'Completed').length;
  const lowStockCount = db.inventory.filter(item => item.stock < item.min).length;
  const fulfilledRequests = db.guestRequests.filter(request => request.status === 'Completed').length;

  document.getElementById('reportSummary').innerHTML = `
    <article class="card"><h3>Tasks completed</h3><div class="stat-num">${completedTasks} / ${db.tasks.length}</div></article>
    <article class="card"><h3>Guest requests fulfilled</h3><div class="stat-num">${fulfilledRequests} / ${db.guestRequests.length}</div></article>
    <article class="card"><h3>Low stock alerts</h3><div class="stat-num status-dirty">${lowStockCount}</div></article>
  `;

  const statuses = ['Clean', 'Inspected', 'Dirty', 'Occupied', 'Out-of-Order'];
  document.getElementById('barChart').innerHTML = statuses.map(status => {
    const count = db.rooms.filter(room => room.status === status).length;
    const percentage = roomTotal ? Math.round(count / roomTotal * 100) : 0;
    return `
    <div class="report-bar-row">
      <div class="report-bar-label"><strong>${status}</strong><span>${count} rooms (${percentage}%)</span></div>
      <div class="report-bar-track"><div class="report-bar-fill ${status}" style="width:${percentage}%; border-radius: 8px;"></div></div>
    </div>`;
  }).join('');
}

document.getElementById('resetData').addEventListener('click', () => {
  if (!window.confirm('Reset all data to default data?')) return;
  Store.reset();
  renderReport();
});

renderReport();