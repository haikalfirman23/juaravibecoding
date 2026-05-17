// outfits.js — Outfit builder & saved outfits logic

let outfitSelectedItems = new Set();

async function renderOutfitBuilder() {
  const items = await db.clothes.toArray();
  const mainContent = document.getElementById('main-content');
  
  // Group items by category
  const grouped = {};
  CATEGORIES.forEach(c => grouped[c] = []);
  items.forEach(item => {
    if (grouped[item.category]) grouped[item.category].push(item);
  });

  const categorySections = CATEGORIES
    .filter(cat => grouped[cat].length > 0)
    .map(cat => `
      <div class="outfit-category-section">
        <h3 class="outfit-cat-title"><i data-lucide="${CATEGORY_ICONS[cat]}"></i> ${cat}</h3>
        <div class="outfit-items-row">
          ${grouped[cat].map(item => `
            <div class="outfit-pick-card ${outfitSelectedItems.has(item.id) ? 'selected' : ''}" 
                 data-id="${item.id}" onclick="toggleOutfitItem(${item.id})">
              <div class="opc-image">
                ${item.imageData ? `<img src="${item.imageData}" alt="${item.name}">` : `<div class="opc-placeholder" style="background:${item.color}22;color:${item.color}"><i data-lucide="${CATEGORY_ICONS[item.category]}"></i></div>`}
              </div>
              <span class="opc-name">${item.name}</span>
              <span class="opc-check"><i data-lucide="check-circle-2"></i></span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

  mainContent.innerHTML = `
    <div class="outfit-builder-view fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Outfit Builder</h1>
          <p class="page-subtitle">Mix and match your wardrobe items</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" onclick="surpriseMe()"><i data-lucide="sparkles"></i> Surprise Me</button>
        </div>
      </div>
      <div class="outfit-builder-layout">
        <div class="outfit-picker glass-card">
          <h3 class="card-title"><i data-lucide="grid-3x3"></i> Select Items</h3>
          ${items.length === 0 ? '<div class="empty-state"><p>Add items to your wardrobe first!</p></div>' : categorySections}
        </div>
        <div class="outfit-preview glass-card">
          <h3 class="card-title"><i data-lucide="eye"></i> Outfit Preview</h3>
          <div class="outfit-preview-items" id="outfit-preview-items">
            <div class="empty-state"><i data-lucide="layers" style="width:48px;height:48px;opacity:0.3;"></i><p>Select items to build your outfit</p></div>
          </div>
          <div class="outfit-save-form" id="outfit-save-form" style="display:none;">
            <input type="text" id="outfit-name" placeholder="Outfit name..." class="outfit-name-input">
            <input type="text" id="outfit-notes" placeholder="Notes (optional)..." class="outfit-notes-input">
            <button class="btn btn-primary" onclick="saveOutfit()"><i data-lucide="save"></i> Save Outfit</button>
          </div>
        </div>
      </div>
    </div>`;
  lucide.createIcons();
}

function toggleOutfitItem(id) {
  if (outfitSelectedItems.has(id)) outfitSelectedItems.delete(id);
  else outfitSelectedItems.add(id);
  updateOutfitPreview();
  // Toggle visual state
  document.querySelectorAll(`.outfit-pick-card[data-id="${id}"]`).forEach(el => el.classList.toggle('selected'));
}

async function updateOutfitPreview() {
  const container = document.getElementById('outfit-preview-items');
  const saveForm = document.getElementById('outfit-save-form');
  if (outfitSelectedItems.size === 0) {
    container.innerHTML = '<div class="empty-state"><i data-lucide="layers" style="width:48px;height:48px;opacity:0.3;"></i><p>Select items to build your outfit</p></div>';
    saveForm.style.display = 'none';
    lucide.createIcons();
    return;
  }
  const items = await Promise.all([...outfitSelectedItems].map(id => db.clothes.get(id)));
  container.innerHTML = items.filter(Boolean).map(item => `
    <div class="outfit-preview-card">
      <div class="opc-img">${item.imageData ? `<img src="${item.imageData}" alt="${item.name}">` : `<div class="opc-placeholder" style="background:${item.color}22;color:${item.color}"><i data-lucide="${CATEGORY_ICONS[item.category]}"></i></div>`}</div>
      <div class="opc-info"><span class="opc-n">${item.name}</span><span class="opc-c">${item.category}</span></div>
      <button class="btn btn-icon btn-sm" onclick="toggleOutfitItem(${item.id})"><i data-lucide="x"></i></button>
    </div>
  `).join('');
  saveForm.style.display = 'flex';
  lucide.createIcons();
}

async function saveOutfit() {
  const name = document.getElementById('outfit-name').value.trim();
  if (!name) { showToast('Please name your outfit', 'error'); return; }
  if (outfitSelectedItems.size < 2) { showToast('Select at least 2 items', 'error'); return; }
  await db.outfits.add({
    name,
    notes: document.getElementById('outfit-notes').value.trim(),
    itemIds: [...outfitSelectedItems],
    dateCreated: new Date()
  });
  showToast('Outfit saved! 🎉');
  outfitSelectedItems.clear();
  navigateTo('saved-outfits');
}

async function surpriseMe() {
  const items = await db.clothes.toArray();
  if (items.length < 2) { showToast('Add more items first!', 'error'); return; }
  const grouped = {};
  items.forEach(item => { if (!grouped[item.category]) grouped[item.category] = []; grouped[item.category].push(item); });
  outfitSelectedItems.clear();
  const priorities = ['Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories'];
  for (const cat of priorities) {
    if (grouped[cat] && grouped[cat].length > 0) {
      const pick = grouped[cat][Math.floor(Math.random() * grouped[cat].length)];
      outfitSelectedItems.add(pick.id);
    }
  }
  // If we didn't get enough, add from remaining
  if (outfitSelectedItems.size < 2) {
    for (const item of items) {
      if (!outfitSelectedItems.has(item.id)) { outfitSelectedItems.add(item.id); break; }
    }
  }
  renderOutfitBuilder();
  showToast('Here\'s a random outfit! 🎲');
}

// Saved Outfits
async function renderSavedOutfits() {
  const outfits = await db.outfits.toArray();
  const mainContent = document.getElementById('main-content');

  let outfitCards = '';
  for (const outfit of outfits.reverse()) {
    const items = await Promise.all(outfit.itemIds.map(id => db.clothes.get(id)));
    const validItems = items.filter(Boolean);
    outfitCards += `
      <div class="saved-outfit-card glass-card">
        <div class="soc-header">
          <h3>${outfit.name}</h3>
          <button class="btn btn-icon btn-sm" onclick="deleteOutfit(${outfit.id})" title="Delete outfit"><i data-lucide="trash-2"></i></button>
        </div>
        ${outfit.notes ? `<p class="soc-notes">${outfit.notes}</p>` : ''}
        <div class="soc-items">
          ${validItems.map(item => `
            <div class="soc-item-thumb" title="${item.name}">
              ${item.imageData ? `<img src="${item.imageData}" alt="${item.name}">` : `<div class="soc-placeholder" style="background:${item.color || '#6366f1'}33;color:${item.color || '#6366f1'}"><i data-lucide="${CATEGORY_ICONS[item.category]}"></i></div>`}
            </div>
          `).join('')}
        </div>
        <div class="soc-footer">
          <span class="soc-date">${formatDate(outfit.dateCreated)}</span>
          <span class="soc-count">${validItems.length} items</span>
        </div>
      </div>`;
  }

  mainContent.innerHTML = `
    <div class="saved-outfits-view fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Saved Outfits</h1>
          <p class="page-subtitle">${outfits.length} outfit${outfits.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button class="btn btn-primary" onclick="navigateTo('outfit-builder')"><i data-lucide="plus"></i> New Outfit</button>
      </div>
      ${outfits.length === 0 ? '<div class="empty-state glass-card"><i data-lucide="layers" style="width:64px;height:64px;opacity:0.3;"></i><h3>No outfits yet</h3><p>Build your first outfit in the Outfit Builder!</p></div>' : `<div class="outfits-grid">${outfitCards}</div>`}
    </div>`;
  lucide.createIcons();
}

async function deleteOutfit(id) {
  if (!confirm('Delete this outfit?')) return;
  await db.outfits.delete(id);
  showToast('Outfit deleted', 'error');
  renderSavedOutfits();
}
