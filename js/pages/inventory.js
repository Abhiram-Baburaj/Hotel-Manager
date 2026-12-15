initLayout('Inventory Management');

const inventoryForm = document.getElementById('invForm');
const inventoryTable = document.getElementById('invTable');

function renderInventory() { 
  const db = Store.get();
  inventoryTable.innerHTML = db.inventory.map(item => {
    const lowStock = item.stock < item.min;
    return `<tr>
      <td><strong>${escapeHTML(item.name)}</strong></td>
      <td>${escapeHTML(item.category)}</td>
      <td><strong>${item.stock}</strong></td>
      <td>${item.min}</td>
      <td><span class="badge ${lowStock ? 'Urgent' : 'Adequate'}">${lowStock ? 'Low stock' : 'Adequate'}</span></td>
      <td>
        <div class="inventory-actions">
          <div class="inventory-stock-controls">
            <button class="sm secondary" type="button" data-stock-change="-1" data-item-id="${escapeHTML(item.id)}">-1</button>
            <button class="sm" type="button" data-stock-change="5" data-item-id="${escapeHTML(item.id)}">+5 restock</button>
          </div>
          <button class="icon-button danger inventory-delete-button" type="button" data-delete-item="${escapeHTML(item.id)}" title="Remove ${escapeHTML(item.name)}">
            <span class="delete-icon-large"></span>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="6">No inventory items have been added.</td></tr>';
}

inventoryForm.addEventListener('submit', event => {
  event.preventDefault();
  const db = Store.get();
  db.inventory.push({
    id: `I${Date.now()}`,
    name: document.getElementById('invName').value.trim(),
    category: document.getElementById('invCat').value,
    stock: Number(document.getElementById('invStock').value),
    min: Number(document.getElementById('invMin').value)
  });
  Store.save(db);
  inventoryForm.reset();
  renderInventory();
});

inventoryTable.addEventListener('click', event => {
  const deleteButton = event.target.closest('[data-delete-item]');
  if (deleteButton) {
    const db = Store.get();
    const item = db.inventory.find(entry => entry.id === deleteButton.dataset.deleteItem);
    if (!item || !window.confirm(`Remove ${item.name} from inventory?`)) return;
    db.inventory = db.inventory.filter(entry => entry.id !== item.id);
    Store.save(db);
    renderInventory();
    return;
  }
  const button = event.target.closest('[data-stock-change]');
  if (!button) return;
  const db = Store.get();
  const item = db.inventory.find(entry => entry.id === button.dataset.itemId);
  if (!item) return;
  item.stock = Math.max(0, item.stock + Number(button.dataset.stockChange));
  Store.save(db);
  renderInventory();
});

renderInventory();