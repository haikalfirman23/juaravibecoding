// utils.js — Utility functions

const CATEGORIES = [
  'Tops', 'Bottoms', 'Dresses', 'Outerwear',
  'Shoes', 'Accessories', 'Activewear', 'Formal'
];

const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter', 'All Season'];

const CATEGORY_ICONS = {
  'Tops': 'shirt',
  'Bottoms': 'rectangle-horizontal',
  'Dresses': 'sparkles',
  'Outerwear': 'cloud-snow',
  'Shoes': 'footprints',
  'Accessories': 'watch',
  'Activewear': 'dumbbell',
  'Formal': 'briefcase'
};

const CATEGORY_COLORS = {
  'Tops': '#a78bfa',
  'Bottoms': '#60a5fa',
  'Dresses': '#f472b6',
  'Outerwear': '#34d399',
  'Shoes': '#fbbf24',
  'Accessories': '#fb923c',
  'Activewear': '#22d3ee',
  'Formal': '#a3a3a3'
};

// Convert image file to base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Generate a placeholder SVG for items without images
function generatePlaceholder(category, color) {
  const icon = CATEGORY_ICONS[category] || 'hanger';
  const bgColor = color || CATEGORY_COLORS[category] || '#6366f1';
  return `
    <div class="item-placeholder" style="background: linear-gradient(135deg, ${bgColor}33, ${bgColor}11);">
      <i data-lucide="${icon}" style="color: ${bgColor}; width: 48px; height: 48px;"></i>
      <span style="color: ${bgColor}; opacity: 0.7; font-size: 0.75rem; margin-top: 0.5rem;">${category}</span>
    </div>
  `;
}

// Get contrast text color for a background
function getContrastColor(hex) {
  if (!hex) return '#ffffff';
  hex = hex.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#1a1a2e' : '#ffffff';
}

// Format date
function formatDate(date) {
  if (!date) return 'Never';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// Debounce function
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Show toast notification
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconName = type === 'success' ? 'check-circle-2' : type === 'error' ? 'x-circle' : 'info';
  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  lucide.createIcons({ nodes: [toast] });
  
  requestAnimationFrame(() => toast.classList.add('show'));
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Color name helper
function getColorName(hex) {
  if (!hex) return 'Unknown';
  const colors = {
    '#FFFFFF': 'White', '#000000': 'Black', '#FF0000': 'Red',
    '#00FF00': 'Green', '#0000FF': 'Blue', '#FFFF00': 'Yellow',
    '#FFA500': 'Orange', '#800080': 'Purple', '#FFC0CB': 'Pink',
    '#808080': 'Gray', '#A52A2A': 'Brown', '#F5F5DC': 'Beige',
    '#000080': 'Navy', '#008080': 'Teal', '#FFD700': 'Gold',
    '#C0C0C0': 'Silver', '#FF6347': 'Coral', '#40E0D0': 'Turquoise'
  };
  
  // Find closest named color
  let closestName = 'Custom';
  let closestDist = Infinity;
  const r1 = parseInt(hex.substr(1, 2), 16);
  const g1 = parseInt(hex.substr(3, 2), 16);
  const b1 = parseInt(hex.substr(5, 2), 16);
  
  for (const [cHex, cName] of Object.entries(colors)) {
    const r2 = parseInt(cHex.substr(1, 2), 16);
    const g2 = parseInt(cHex.substr(3, 2), 16);
    const b2 = parseInt(cHex.substr(5, 2), 16);
    const dist = Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
    if (dist < closestDist) {
      closestDist = dist;
      closestName = cName;
    }
  }
  return closestName;
}
