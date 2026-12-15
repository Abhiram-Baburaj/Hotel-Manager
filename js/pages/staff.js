initLayout('Staff Roster');

const staffTable = document.getElementById('staffTable');
const staffForm = document.getElementById('staffForm');

function renderStaff() {
  const db = Store.get();
  staffTable.innerHTML = db.staff.map(member => {
    const assignedCount = db.rooms.filter(room => room.checkstaff === member.name).length;
    const options = ['On Duty', 'On Break', 'Off Shift'].map(status =>
      `<option value="${status}" ${member.status === status ? 'selected' : ''}>${status}</option>`
    ).join('');
    return `
    <tr>
      <td><strong>${escapeHTML(member.name)}</strong></td>
      <td>${escapeHTML(member.role)}</td>
      <td>${escapeHTML(member.shift)}</td>
      <td>${assignedCount} rooms</td>
      <td><span class="badge">${escapeHTML(member.status)}</span></td>
      <td><select class="sm" data-staff-status="${escapeHTML(member.id)}">${options}</select></td>
      <td style="text-align: center;"><button class="icon-button danger" type="button" data-delete-staff="${escapeHTML(member.id)}" title="Remove ${escapeHTML(member.name)}">
        <span class="delete-icon"></span>
      </button></td>
    </tr>`;
  }).join('') || '<tr><td colspan="7">No staff records found.</td></tr>';
}

staffForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  const name = document.getElementById('staffName').value.trim();
  if (db.staff.some(member => member.name.toLowerCase() === name.toLowerCase())) {
    window.alert('An employee with that name already exists.');
    return;
  }
  db.staff.push({
    id: `S${Date.now()}`,
    name,
    role: document.getElementById('staffRole').value.trim(),
    shift: document.getElementById('staffShift').value,
    status: 'On Duty'
  });
  Store.save(db);
  staffForm.reset();
  renderStaff();
});

staffTable.addEventListener('change', event => {
  const select = event.target.closest('[data-staff-status]');
  if (!select) return;
  const db = Store.get();
  const member = db.staff.find(item => item.id === select.dataset.staffStatus);
  if (!member) return;
  member.status = select.value;
  Store.save(db);
  renderStaff();
});

staffTable.addEventListener('click', event => {
  const button = event.target.closest('[data-delete-staff]');
  if (!button) return;
  const db = Store.get();
  const member = db.staff.find(item => item.id === button.dataset.deleteStaff);
  if (!member || !window.confirm(`Remove ${member.name} from the staff roster?`)) return;
  db.staff = db.staff.filter(item => item.id !== member.id);
  db.rooms.forEach(room => {
    if (room.checkstaff === member.name) room.checkstaff = 'Unassigned';
  });
  Store.save(db);
  renderStaff();
});

renderStaff();