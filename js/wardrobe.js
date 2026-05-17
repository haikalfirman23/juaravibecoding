// wardrobe.js — Wardrobe CRUD operations & rendering

let currentFilter = { category: '', color: '', season: '', search: '', favOnly: false, sort: 'dateAdded-desc' };

async function renderWardrobe() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="wardrobe-view fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">My Wardrobe</h1>
          <p class="page-subtitle" id="wardrobe-count"></p>
        </div>
        <button class="btn btn-primary" onclick="navigateTo('add-item')">
          <i data-lucide="plus"></i> Add Item
        </button>
      </div>
      <div class="filter-bar glass-card">
        <div class="search-box">
          <i data-lucide="search"></i>
          <input type="text" id="search-input" placeholder="Search items..." oninput="onSearchInput(this.value)">
        </div>
        <div class="filter-group">
          <select id="filter-category" onchange="currentFilter.category=this.value;applyFilters()">
            <option value="">All Categories</option>
            ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
          </select>
          <select id="filter-season" onchange="currentFilter.season=this.value;applyFilters()">
            <option value="">All Seasons</option>
            ${SEASONS.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
          <select id="filter-sort" onchange="currentFilter.sort=this.value;applyFilters()">
            <option value="dateAdded-desc">Newest First</option>
            <option value="dateAdded-asc">Oldest First</option>
            <option value="name-asc">Name A-Z</option>
            <option value="name-desc">Name Z-A</option>
            <option value="timesWorn-desc">Most Worn</option>
          </select>
          <button class="btn btn-icon ${currentFilter.favOnly ? 'active' : ''}" id="fav-filter-btn" onclick="toggleFavFilter()" title="Favorites only">
            <i data-lucide="heart"></i>
          </button>
        </div>
      </div>
      <div class="items-grid" id="items-grid"></div>
    </div>`;
  lucide.createIcons();
  applyFilters();
}

const onSearchInput = debounce((value) => { currentFilter.search = value; applyFilters(); });

function toggleFavFilter() {
  currentFilter.favOnly = !currentFilter.favOnly;
  const btn = document.getElementById('fav-filter-btn');
  btn.classList.toggle('active', currentFilter.favOnly);
  applyFilters();
}

async function applyFilters() {
  let items = await db.clothes.toArray();
  if (currentFilter.search) {
    const q = currentFilter.search.toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || (i.brand && i.brand.toLowerCase().includes(q)));
  }
  if (currentFilter.category) items = items.filter(i => i.category === currentFilter.category);
  if (currentFilter.season) items = items.filter(i => i.season && i.season.includes(currentFilter.season));
  if (currentFilter.favOnly) items = items.filter(i => i.isFavorite);

  const [field, dir] = currentFilter.sort.split('-');
  items.sort((a, b) => {
    let va = a[field], vb = b[field];
    if (field === 'dateAdded') { va = new Date(va); vb = new Date(vb); }
    if (field === 'name') { va = (va || '').toLowerCase(); vb = (vb || '').toLowerCase(); }
    if (va < vb) return dir === 'asc' ? -1 : 1;
    if (va > vb) return dir === 'asc' ? 1 : -1;
    return 0;
  });

  const grid = document.getElementById('items-grid');
  const countEl = document.getElementById('wardrobe-count');
  if (countEl) countEl.textContent = `${items.length} item${items.length !== 1 ? 's' : ''}`;

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state"><i data-lucide="shirt" style="width:64px;height:64px;opacity:0.3;"></i><h3>No items found</h3><p>Try adjusting your filters or add some items!</p></div>`;
    lucide.createIcons();
    return;
  }
  grid.innerHTML = items.map(item => createItemCard(item)).join('');
  lucide.createIcons();
}

// Add Item Form
function renderAddItem(editId = null) {
  const mainContent = document.getElementById('main-content');
  const isEdit = editId !== null;
  mainContent.innerHTML = `
    <div class="add-item-view fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">${isEdit ? 'Edit Item' : 'Add New Item'}</h1>
          <p class="page-subtitle">${isEdit ? 'Update your item details' : 'Add a new piece to your wardrobe'}</p>
        </div>
      </div>
      <form class="glass-card item-form" id="item-form" onsubmit="handleItemSubmit(event, ${editId})">
        <div class="form-grid">
          <div class="form-image-upload" id="image-upload-area">
            <div class="upload-preview" id="upload-preview">
              <i data-lucide="image-plus"></i>
              <span>Click or drag to upload</span>
            </div>
            <input type="file" id="item-image" accept="image/*" onchange="handleImageSelect(this)" hidden>
          </div>
          <div class="form-fields">
            <div class="form-group">
              <label for="item-name">Name *</label>
              <input type="text" id="item-name" required placeholder="e.g., Classic White Tee">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="item-category">Category *</label>
                <select id="item-category" required>
                  <option value="">Select category</option>
                  ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="item-color">Color</label>
                <div class="color-input-wrapper">
                  <input type="color" id="item-color" value="#6366f1">
                  <span id="color-name-display">Custom</span>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Season</label>
              <div class="season-chips" id="season-chips">
                ${SEASONS.map(s => `<button type="button" class="chip" data-season="${s}" onclick="toggleSeasonChip(this)">${s}</button>`).join('')}
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="item-brand">Brand</label>
                <input type="text" id="item-brand" placeholder="e.g., Uniqlo">
              </div>
              <div class="form-group">
                <label for="item-price">Price ($)</label>
                <input type="number" id="item-price" min="0" step="0.01" placeholder="0.00">
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-ghost" onclick="navigateTo('wardrobe')">Cancel</button>
              <button type="submit" class="btn btn-primary">${isEdit ? 'Update Item' : 'Add to Wardrobe'}</button>
            </div>
          </div>
        </div>
      </form>
    </div>`;

  lucide.createIcons();
  setupImageUpload();
  setupColorPreview();
  if (isEdit) loadItemForEdit(editId);
}

function setupImageUpload() {
  const area = document.getElementById('image-upload-area');
  const input = document.getElementById('item-image');
  area.addEventListener('click', () => input.click());
  area.addEventListener('dragover', e => { e.preventDefault(); area.classList.add('drag-over'); });
  area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
  area.addEventListener('drop', e => {
    e.preventDefault(); area.classList.remove('drag-over');
    if (e.dataTransfer.files.length) { input.files = e.dataTransfer.files; handleImageSelect(input); }
  });
}

async function handleImageSelect(input) {
  if (!input.files[0]) return;
  const base64 = await fileToBase64(input.files[0]);
  const preview = document.getElementById('upload-preview');
  preview.innerHTML = `<img src="${base64}" alt="Preview">`;
  preview.dataset.imageData = base64;
}

function setupColorPreview() {
  const colorInput = document.getElementById('item-color');
  const display = document.getElementById('color-name-display');
  colorInput.addEventListener('input', () => { display.textContent = getColorName(colorInput.value); });
}

function toggleSeasonChip(btn) {
  btn.classList.toggle('active');
}

async function handleItemSubmit(e, editId) {
  e.preventDefault();
  const preview = document.getElementById('upload-preview');
  const selectedSeasons = [...document.querySelectorAll('.chip.active')].map(c => c.dataset.season);
  
  const itemData = {
    name: document.getElementById('item-name').value,
    category: document.getElementById('item-category').value,
    color: document.getElementById('item-color').value,
    season: selectedSeasons.length ? selectedSeasons : ['All Season'],
    brand: document.getElementById('item-brand').value || '',
    price: parseFloat(document.getElementById('item-price').value) || 0,
    imageData: preview.dataset.imageData || '',
    isFavorite: false,
    timesWorn: 0,
    dateAdded: new Date(),
    lastWorn: null
  };

  if (editId) {
    await db.clothes.update(editId, itemData);
    showToast('Item updated successfully!');
  } else {
    await db.clothes.add(itemData);
    showToast('Item added to wardrobe!');
  }
  navigateTo('wardrobe');
}

async function loadItemForEdit(id) {
  const item = await db.clothes.get(id);
  if (!item) return;
  document.getElementById('item-name').value = item.name;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-color').value = item.color || '#6366f1';
  document.getElementById('item-brand').value = item.brand || '';
  document.getElementById('item-price').value = item.price || '';
  document.getElementById('color-name-display').textContent = getColorName(item.color);
  
  if (item.imageData) {
    const preview = document.getElementById('upload-preview');
    preview.innerHTML = `<img src="${item.imageData}" alt="Preview">`;
    preview.dataset.imageData = item.imageData;
  }
  if (item.season) {
    item.season.forEach(s => {
      const chip = document.querySelector(`.chip[data-season="${s}"]`);
      if (chip) chip.classList.add('active');
    });
  }
}

// Item Detail Modal
async function showItemDetail(id) {
  const item = await db.clothes.get(id);
  if (!item) return;
  const modal = document.getElementById('modal-overlay');
  modal.innerHTML = `
    <div class="modal glass-card fade-in" onclick="event.stopPropagation()">
      <button class="modal-close" onclick="closeModal()"><i data-lucide="x"></i></button>
      <div class="detail-layout">
        <div class="detail-image">
          ${item.imageData ? `<img src="${item.imageData}" alt="${item.name}">` : generatePlaceholder(item.category, item.color)}
        </div>
        <div class="detail-info">
          <h2>${item.name}</h2>
          <div class="detail-badges">
            <span class="badge" style="background:${CATEGORY_COLORS[item.category]}22;color:${CATEGORY_COLORS[item.category]}">${item.category}</span>
            <span class="badge color-badge"><span class="color-dot" style="background:${item.color}"></span>${getColorName(item.color)}</span>
            ${item.brand ? `<span class="badge">${item.brand}</span>` : ''}
          </div>
          <div class="detail-stats">
            <div class="detail-stat"><span class="ds-label">Times Worn</span><span class="ds-value">${item.timesWorn || 0}</span></div>
            <div class="detail-stat"><span class="ds-label">Price</span><span class="ds-value">${item.price ? '$' + item.price : '—'}</span></div>
            <div class="detail-stat"><span class="ds-label">Added</span><span class="ds-value">${formatDate(item.dateAdded)}</span></div>
            <div class="detail-stat"><span class="ds-label">Last Worn</span><span class="ds-value">${formatDate(item.lastWorn)}</span></div>
          </div>
          <div class="detail-seasons">${(item.season || []).map(s => `<span class="chip active">${s}</span>`).join('')}</div>
          <div class="detail-actions">
            <button class="btn btn-primary" onclick="markWorn(${item.id})"><i data-lucide="check"></i> Worn Today</button>
            <button class="btn btn-secondary" onclick="toggleFavorite(${item.id})"><i data-lucide="${item.isFavorite ? 'heart-off' : 'heart'}"></i> ${item.isFavorite ? 'Unfavorite' : 'Favorite'}</button>
            <button class="btn btn-ghost" onclick="closeModal();renderAddItem(${item.id})"><i data-lucide="pencil"></i> Edit</button>
            <button class="btn btn-danger" onclick="deleteItem(${item.id})"><i data-lucide="trash-2"></i> Delete</button>
          </div>
        </div>
      </div>
    </div>`;
  modal.classList.add('show');
  lucide.createIcons();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('show');
}

async function markWorn(id) {
  const item = await db.clothes.get(id);
  await db.clothes.update(id, { timesWorn: (item.timesWorn || 0) + 1, lastWorn: new Date() });
  showToast('Marked as worn today! 👕');
  closeModal();
  if (document.querySelector('.wardrobe-view')) applyFilters();
  else if (document.querySelector('.dashboard-view')) renderDashboard();
}

async function toggleFavorite(id) {
  const item = await db.clothes.get(id);
  await db.clothes.update(id, { isFavorite: !item.isFavorite });
  showToast(item.isFavorite ? 'Removed from favorites' : 'Added to favorites! ❤️');
  closeModal();
  if (document.querySelector('.wardrobe-view')) applyFilters();
  else if (document.querySelector('.dashboard-view')) renderDashboard();
}

async function deleteItem(id) {
  if (!confirm('Delete this item from your wardrobe?')) return;
  await db.clothes.delete(id);
  showToast('Item deleted', 'error');
  closeModal();
  if (document.querySelector('.wardrobe-view')) applyFilters();
  else if (document.querySelector('.dashboard-view')) renderDashboard();
}
