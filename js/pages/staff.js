initLayout('Staff Roster');

const staffTable = document.getElementById('staffTable');

function renderStaff() {
  const db = Store.get();
  staffTable.innerHTML = db.staff.map(member => {
    const assignedCount = db.rooms.filter(room => room.checkstaff === member.name).length;
    const options = ['On Duty', 'On Break', 'Off Shift'].map(status =>
      `<option value="${status}" ${member.status === status ? 'selected' : ''}>${status}</option>`
    ).join('');
    return `
    <tr>
      <td><strong>${member.name}</strong></td>
      <td>${member.role}</td>
      <td>${escapeHTML(member.shift)}</td>
      <td>${assignedCount} rooms</td>
      <td><span class="badge">${member.status}</span></td>
      <td><select class="sm" data-staff-status="${member.id}">${options}</select></td>
    </tr>`;
  }).join('') || '<tr><td colspan="6">No staff records found.</td></tr>';
}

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

renderStaff();