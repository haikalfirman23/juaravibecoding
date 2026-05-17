// app.js — Main app initialization, routing, theme toggle

let currentView = 'dashboard';

// Navigation
function navigateTo(view) {
  currentView = view;
  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-view="${view}"]`);
  if (navItem) navItem.classList.add('active');
  // Also handle parent views for sub-routes
  if (view === 'add-item') {
    document.querySelector('.nav-item[data-view="wardrobe"]')?.classList.add('active');
  }

  switch (view) {
    case 'dashboard': renderDashboard(); break;
    case 'wardrobe': renderWardrobe(); break;
    case 'add-item': renderAddItem(); break;
    case 'outfit-builder': renderOutfitBuilder(); break;
    case 'saved-outfits': renderSavedOutfits(); break;
    default: renderDashboard();
  }
}

// Theme Toggle
function initTheme() {
  const saved = localStorage.getItem('wardrobeiq-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('wardrobeiq-theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = theme === 'dark'
      ? '<i data-lucide="sun"></i>'
      : '<i data-lucide="moon"></i>';
    lucide.createIcons({ nodes: [btn] });
  }
}

// Mobile sidebar toggle
function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('open');
  document.querySelector('.sidebar-overlay').classList.toggle('show');
}

function closeSidebar() {
  document.querySelector('.sidebar').classList.remove('open');
  document.querySelector('.sidebar-overlay').classList.remove('show');
}

// Init
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  await seedDemoData();
  navigateTo('dashboard');

  // Close modal on overlay click
  document.getElementById('modal-overlay').addEventListener('click', closeModal);

  // Mobile nav items close sidebar
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 768) closeSidebar();
    });
  });
});
