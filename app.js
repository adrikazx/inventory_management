// Simple inventory using localStorage. Beginner-friendly and commented.
(function(){
  const STORAGE_KEY = 'simpleInventory.items';

  // small helper and defensive checks so beginners get a clear error
  const $id = (id) => document.getElementById(id);
  const addForm = $id('addForm');
  const nameInput = $id('nameInput');
  const qtyInput = $id('qtyInput');
  const itemsBody = $id('itemsBody');
  const itemsTable = $id('itemsTable');
  const empty = $id('empty');
  const clearBtn = $id('clearBtn');

  // If any required element is missing (wrong file, wrong path, or opened JS alone),
  // show an on-page message and stop to avoid confusing runtime errors.
  if(!addForm || !nameInput || !qtyInput || !itemsBody || !itemsTable || !empty || !clearBtn){
    console.error('Simple Inventory: Required page elements are missing', {addForm, nameInput, qtyInput, itemsBody, itemsTable, empty, clearBtn});
    document.body.innerHTML = '';
    const wrap = document.createElement('main');
    wrap.style.fontFamily = 'Segoe UI, Roboto, Arial, sans-serif';
    wrap.style.margin = '20px';
    wrap.innerHTML = '<h1>Simple Inventory — Error</h1>' +
      '<p>Required page elements were not found. Make sure <code>index.html</code>, <code>styles.css</code> and <code>app.js</code> are in the same folder and you opened <code>index.html</code> in your browser.</p>' +
      '<p>Open the browser console (F12) and check for errors shown there.</p>';
    document.body.appendChild(wrap);
    return;
  }

  // Load items from localStorage, or return empty array
  function loadItems(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      console.error('Failed to load items', e);
      return [];
    }
  }

  // Save items to localStorage
  function saveItems(items){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  // Render the items list into the table body
  function render(){
    const items = loadItems();
    itemsBody.innerHTML = '';
    if(items.length === 0){
      itemsTable.style.display = 'none';
      empty.style.display = 'block';
      return;
    }
    itemsTable.style.display = '';
    empty.style.display = 'none';

    items.forEach(item => {
      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      nameTd.textContent = item.name;

      const qtyTd = document.createElement('td');
      qtyTd.textContent = item.qty;

      const actionsTd = document.createElement('td');
      const actions = document.createElement('div');
      actions.className = 'actions';

      const inc = document.createElement('button');
      inc.textContent = '+';
      inc.className = 'action-btn';
      inc.title = 'Increase quantity';
      inc.addEventListener('click', ()=>{ updateQuantity(item.id, 1); });

      const dec = document.createElement('button');
      dec.textContent = '-';
      dec.className = 'action-btn';
      dec.title = 'Decrease quantity';
      dec.addEventListener('click', ()=>{ updateQuantity(item.id, -1); });

      const del = document.createElement('button');
      del.textContent = 'Remove';
      del.className = 'action-btn';
      del.title = 'Remove item';
      del.addEventListener('click', ()=>{ removeItem(item.id); });

      actions.appendChild(inc);
      actions.appendChild(dec);
      actions.appendChild(del);
      actionsTd.appendChild(actions);

      tr.appendChild(nameTd);
      tr.appendChild(qtyTd);
      tr.appendChild(actionsTd);
      itemsBody.appendChild(tr);
    });
  }

  // Add a new item (or merge if same name)
  function addItem(name, qty){
    if(!name) return;
    const items = loadItems();
    // simple case-insensitive merge by name
    const existing = items.find(i => i.name.toLowerCase() === name.toLowerCase());
    if(existing){
      existing.qty = Math.max(0, existing.qty + qty);
    }else{
      items.push({ id: Date.now().toString(), name: name.trim(), qty: Math.max(0, qty) });
    }
    saveItems(items);
    render();
  }

  // Update quantity by delta (can be negative)
  function updateQuantity(id, delta){
    const items = loadItems();
    const it = items.find(i => i.id === id);
    if(!it) return;
    it.qty = Math.max(0, it.qty + delta);
    saveItems(items);
    render();
  }

  // Remove item by id
  function removeItem(id){
    let items = loadItems();
    items = items.filter(i => i.id !== id);
    saveItems(items);
    render();
  }

  // Clear all items (confirmation)
  function clearAll(){
    if(!confirm('Clear all items? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    render();
  }

  // Wire form submit
  addForm.addEventListener('submit', function(e){
    e.preventDefault();
    const name = nameInput.value.trim();
    const qty = parseInt(qtyInput.value, 10) || 0;
    if(!name){
      alert('Please enter a name');
      return;
    }
    addItem(name, qty);
    nameInput.value = '';
    qtyInput.value = '1';
    nameInput.focus();
  });

  clearBtn.addEventListener('click', clearAll);

  // First render on load
  render();
})();