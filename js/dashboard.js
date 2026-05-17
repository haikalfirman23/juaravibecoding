// dashboard.js — Dashboard stats & charts

async function renderDashboard() {
  const items = await db.clothes.toArray();
  const outfits = await db.outfits.toArray();
  
  const totalItems = items.length;
  const totalOutfits = outfits.length;
  const totalValue = items.reduce((sum, item) => sum + (item.price || 0), 0);
  const favorites = items.filter(i => i.isFavorite).length;
  const totalWears = items.reduce((sum, item) => sum + (item.timesWorn || 0), 0);
  
  const categoryBreakdown = {};
  CATEGORIES.forEach(cat => categoryBreakdown[cat] = 0);
  items.forEach(item => {
    if (categoryBreakdown[item.category] !== undefined) {
      categoryBreakdown[item.category]++;
    }
  });
  
  const mostWorn = [...items].sort((a, b) => (b.timesWorn || 0) - (a.timesWorn || 0)).slice(0, 5);
  const recentItems = [...items].sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)).slice(0, 6);

  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = buildDashboardHTML(totalItems, favorites, totalOutfits, totalValue, totalWears, categoryBreakdown, mostWorn, recentItems);

  lucide.createIcons();
  renderCategoryChart(categoryBreakdown);
}

function buildDashboardHTML(totalItems, favorites, totalOutfits, totalValue, totalWears, categoryBreakdown, mostWorn, recentItems) {
  const statsCards = [
    { icon: 'shirt', value: totalItems, label: 'Total Items', accent: '#a78bfa' },
    { icon: 'heart', value: favorites, label: 'Favorites', accent: '#f472b6' },
    { icon: 'layers', value: totalOutfits, label: 'Outfits', accent: '#34d399' },
    { icon: 'dollar-sign', value: '$' + totalValue.toLocaleString(), label: 'Total Value', accent: '#fbbf24' }
  ];

  const statsHTML = statsCards.map(s => `
    <div class="stat-card" style="--accent: ${s.accent};">
      <div class="stat-icon"><i data-lucide="${s.icon}"></i></div>
      <div class="stat-info">
        <span class="stat-value">${s.value}</span>
        <span class="stat-label">${s.label}</span>
      </div>
    </div>`).join('');

  const avgCost = totalItems > 0 ? Math.round(totalValue / totalItems) : 0;
  const avgCPW = totalWears > 0 ? (totalValue / totalWears).toFixed(2) : '0.00';
  const catsUsed = Object.values(categoryBreakdown).filter(v => v > 0).length;

  const mostWornHTML = mostWorn.map((item, i) => `
    <div class="most-worn-item">
      <span class="mw-rank">#${i + 1}</span>
      <div class="mw-color-dot" style="background: ${item.color || '#6366f1'}"></div>
      <span class="mw-name">${item.name}</span>
      <span class="mw-count">${item.timesWorn || 0}×</span>
    </div>`).join('');

  const recentHTML = recentItems.map(item => createItemCard(item, true)).join('');

  return `
    <div class="dashboard-view fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Your wardrobe at a glance</p>
        </div>
        <button class="btn btn-primary" onclick="navigateTo('add-item')">
          <i data-lucide="plus"></i> Add Item
        </button>
      </div>
      <div class="stats-grid">${statsHTML}</div>
      <div class="dashboard-row">
        <div class="glass-card chart-card">
          <h3 class="card-title"><i data-lucide="pie-chart"></i> Category Breakdown</h3>
          <div class="chart-container"><canvas id="category-chart"></canvas></div>
        </div>
        <div class="glass-card quick-stats-card">
          <h3 class="card-title"><i data-lucide="trending-up"></i> Quick Stats</h3>
          <div class="quick-stats-list">
            <div class="quick-stat-item"><span class="qs-label">Total Wears</span><span class="qs-value">${totalWears}</span></div>
            <div class="quick-stat-item"><span class="qs-label">Avg. Cost/Item</span><span class="qs-value">$${avgCost}</span></div>
            <div class="quick-stat-item"><span class="qs-label">Avg. Cost/Wear</span><span class="qs-value">$${avgCPW}</span></div>
            <div class="quick-stat-item"><span class="qs-label">Categories Used</span><span class="qs-value">${catsUsed}/${CATEGORIES.length}</span></div>
          </div>
          <h3 class="card-title" style="margin-top:1.5rem;"><i data-lucide="trophy"></i> Most Worn</h3>
          <div class="most-worn-list">${mostWornHTML}</div>
        </div>
      </div>
      <div class="glass-card">
        <div class="card-header-row">
          <h3 class="card-title"><i data-lucide="clock"></i> Recently Added</h3>
          <button class="btn btn-ghost" onclick="navigateTo('wardrobe')">View All <i data-lucide="arrow-right"></i></button>
        </div>
        <div class="recent-items-grid">${recentHTML}</div>
      </div>
    </div>`;
}

function renderCategoryChart(breakdown) {
  const canvas = document.getElementById('category-chart');
  if (!canvas) return;
  const labels = [], data = [], colors = [];
  for (const [cat, count] of Object.entries(breakdown)) {
    if (count > 0) { labels.push(cat); data.push(count); colors.push(CATEGORY_COLORS[cat] || '#6366f1'); }
  }
  if (data.length === 0) {
    canvas.parentElement.innerHTML = '<p class="empty-chart-msg">Add items to see your breakdown</p>';
    return;
  }
  new Chart(canvas, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderColor: 'transparent', borderWidth: 0, hoverOffset: 8 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '68%',
      plugins: {
        legend: { position: 'bottom', labels: { color: '#e2e8f0', padding: 16, usePointStyle: true, pointStyleWidth: 10, font: { family: 'Inter', size: 12 } } },
        tooltip: { backgroundColor: 'rgba(15,15,30,0.9)', titleFont: { family: 'Inter' }, bodyFont: { family: 'Inter' }, padding: 12, cornerRadius: 8 }
      }
    }
  });
}

function createItemCard(item, compact = false) {
  const imageContent = item.imageData
    ? `<img src="${item.imageData}" alt="${item.name}" class="item-card-img">`
    : generatePlaceholder(item.category, item.color);
  return `
    <div class="item-card ${compact ? 'compact' : ''}" data-id="${item.id}" onclick="showItemDetail(${item.id})">
      <div class="item-card-image">
        ${imageContent}
        ${item.isFavorite ? '<span class="fav-badge"><i data-lucide="heart"></i></span>' : ''}
      </div>
      <div class="item-card-body">
        <h4 class="item-card-name">${item.name}</h4>
        <div class="item-card-meta">
          <span class="item-card-category"><i data-lucide="${CATEGORY_ICONS[item.category] || 'tag'}" style="width:14px;height:14px;"></i> ${item.category}</span>
          ${!compact ? `<span class="item-card-worn">${item.timesWorn || 0}× worn</span>` : ''}
        </div>
      </div>
    </div>`;
}
