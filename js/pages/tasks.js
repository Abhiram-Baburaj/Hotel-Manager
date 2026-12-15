initLayout('Staff Task Assignment');

const taskForm = document.getElementById('taskForm');
const taskTable = document.getElementById('taskTable');
const clearCompletedTasks = document.getElementById('clearCompletedTasks');

function populateTaskOptions() {
  const db = Store.get();
  document.getElementById('taskRoom').innerHTML = db.rooms.map(room =>
    `<option value="${escapeHTML(room.number)}">Room ${escapeHTML(room.number)} (${escapeHTML(room.status)})</option>`
  ).join('');
  document.getElementById('taskStaff').innerHTML = db.staff.map(member =>
    `<option value="${escapeHTML(member.name)}">${escapeHTML(member.name)}</option>`
  ).join('');
}

function renderTasks() {
  const db = Store.get();
  taskTable.innerHTML = db.tasks.map(task => `
    <tr>
      <td><strong>Room ${escapeHTML(task.room)}</strong></td>
      <td>${escapeHTML(task.staff)}</td>
      <td><span class="badge ${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span></td>
      <td>${escapeHTML(task.note)}</td>
      <td><span class="badge ${escapeHTML(task.status)}">${escapeHTML(task.status)}</span></td>
      <td>${task.status === 'Pending' ? `<button class="sm" type="button" data-complete-task="${escapeHTML(task.id)}">Mark done</button>` : 'Finished'}</td>
      <td style="text-align: center;"><button class="icon-button danger task-delete-button" type="button" data-delete-task="${escapeHTML(task.id)}" title="Delete task">
        <span class="delete-icon"></span>
      </button></td>
    </tr>
  `).join('') || '<tr><td colspan="7">No tasks have been assigned.</td></tr>';
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  db.tasks.unshift({
    id: `T${Date.now()}`,
    room: document.getElementById('taskRoom').value,
    staff: document.getElementById('taskStaff').value,
    priority: document.getElementById('taskPriority').value,
    note: document.getElementById('taskNote').value.trim(),
    status: 'Pending'
  });
  const room = db.rooms.find(item => item.number === document.getElementById('taskRoom').value);
  if (room) room.checkstaff = document.getElementById('taskStaff').value;
  Store.save(db);
  taskForm.reset();
  populateTaskOptions();
  renderTasks();
});

taskTable.addEventListener('click', event => {
  const deleteButton = event.target.closest('[data-delete-task]');
  if (deleteButton) {
    const db = Store.get();
    const task = db.tasks.find(item => item.id === deleteButton.dataset.deleteTask);
    if (!task || !window.confirm(`Delete the task for room ${task.room}?`)) return;
    db.tasks = db.tasks.filter(item => item.id !== task.id);
    Store.save(db);
    renderTasks();
    return;
  }
  const button = event.target.closest('[data-complete-task]');
  if (!button) return;
  const db = Store.get();
  const task = db.tasks.find(item => item.id === button.dataset.completeTask);
  if (!task) return;
  task.status = 'Completed';
  const room = db.rooms.find(item => item.number === task.room);
  if (room && room.status === 'Dirty') room.status = 'Clean';
  Store.save(db);
  renderTasks();
});

clearCompletedTasks.addEventListener('click', () => {
  const db = Store.get();
  const completedCount = db.tasks.filter(task => task.status === 'Completed').length;
  if (!completedCount || !window.confirm(`Clear all ${completedCount} finished task${completedCount === 1 ? '' : 's'}?`)) return;
  db.tasks = db.tasks.filter(task => task.status !== 'Completed');
  Store.save(db);
  renderTasks();
});

populateTaskOptions();
renderTasks();