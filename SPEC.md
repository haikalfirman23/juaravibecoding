# WardrobeIQ — Smart Wardrobe Management App

## Product Specification Document
**Version:** 1.0  
**Date:** 2026-05-17  
**Author:** Product Manager (AI)

---

## 1. Product Overview

**WardrobeIQ** is a modern, visually stunning single-page web application that helps users organize, categorize, and plan outfits from their personal wardrobe. It uses browser-based local storage (IndexedDB) for persistence — no backend required — making it instantly deployable as a static site.

### Vision
Turn the chaotic closet experience into a beautifully organized digital wardrobe where users can catalog every item, build outfits, and get daily outfit suggestions.

---

## 2. Target Users

- Fashion-conscious individuals who want to organize their clothing
- Minimalists tracking what they own to avoid over-purchasing
- Anyone who struggles with "I have nothing to wear" syndrome

---

## 3. Core Features

### 3.1 📦 Wardrobe Inventory (CRUD)
- **Add items** with: name, category, color, season, brand (optional), image upload (stored as base64 in IndexedDB)
- **Categories:** Tops, Bottoms, Dresses, Outerwear, Shoes, Accessories, Activewear, Formal
- **Edit / Delete** items
- **Favorite** items (star toggle)
- **View** items in a responsive card grid with image thumbnails

### 3.2 🔍 Search & Filter
- Real-time search by item name or brand
- Filter by: category, color, season, favorites
- Sort by: date added, name, category

### 3.3 👔 Outfit Builder
- Drag-and-drop (or click-to-select) items to compose an outfit
- Save outfits with a name and optional notes
- View saved outfits in a gallery

### 3.4 🎲 Random Outfit Suggestion
- "Surprise Me" button generates a random outfit based on selected season/weather
- Picks one item from each essential category (top, bottom, shoes + optional outerwear/accessory)

### 3.5 📊 Wardrobe Stats Dashboard
- Total items count
- Breakdown by category (donut chart)
- Most-worn / least-worn tracking (if the user marks items as "worn today")
- Cost-per-wear calculator (optional price field)

### 3.6 🌙 Dark/Light Theme
- Toggle between dark and light modes
- Persisted in localStorage

---

## 4. Non-Functional Requirements

| Requirement | Detail |
|---|---|
| **Stack** | Vanilla HTML + CSS + JavaScript (single-page app) |
| **Storage** | IndexedDB via a lightweight wrapper (Dexie.js from CDN) |
| **Deployment** | Static files — deployable anywhere (Vercel, Netlify, GitHub Pages) |
| **Responsiveness** | Fully responsive: mobile-first, works on 320px to 4K |
| **Performance** | < 2s first paint, smooth 60fps animations |
| **Browser Support** | Latest Chrome, Firefox, Safari, Edge |
| **No Backend** | 100% client-side, zero server dependencies |

---

## 5. UI/UX Design Direction

### Visual Style
- **Glassmorphism** cards with frosted-glass effect
- **Gradient accents** (purple-to-pink primary palette)
- **Dark mode default** with deep charcoal backgrounds
- **Smooth micro-animations**: card hover lifts, page transitions, button ripple effects
- **Modern typography**: Google Fonts — "Inter" for body, "Outfit" for headings
- **Iconography**: Lucide Icons via CDN

### Layout
- **Sidebar navigation** (collapsible on mobile → bottom tab bar)
- **Main content area** with header and contextual actions
- Five main views:
  1. **Dashboard** — Stats overview + recent items
  2. **My Wardrobe** — Full inventory grid with filters
  3. **Add Item** — Form/modal for adding new clothing
  4. **Outfit Builder** — Compose and save outfits
  5. **Saved Outfits** — Gallery of saved combinations

---

## 6. Data Model

### ClothingItem
```
{
  id: auto-increment,
  name: string,
  category: string (enum),
  color: string,
  season: string[] ("Spring", "Summer", "Fall", "Winter", "All Season"),
  brand: string (optional),
  price: number (optional),
  imageData: string (base64),
  isFavorite: boolean,
  timesWorn: number,
  dateAdded: Date,
  lastWorn: Date | null
}
```

### Outfit
```
{
  id: auto-increment,
  name: string,
  notes: string (optional),
  itemIds: number[],
  dateCreated: Date
}
```

---

## 7. File Structure

```
app_build/
├── index.html          # Single HTML entry point
├── css/
│   └── styles.css      # All styles (design system + components + layouts)
├── js/
│   ├── app.js          # Main app initialization, routing, theme toggle
│   ├── db.js           # IndexedDB setup with Dexie.js
│   ├── wardrobe.js     # Wardrobe CRUD operations & rendering
│   ├── outfits.js      # Outfit builder & saved outfits logic
│   ├── dashboard.js    # Dashboard stats & charts
│   └── utils.js        # Utility functions (image handling, random, etc.)
└── assets/
    └── (empty — images stored in IndexedDB)
```

---

## 8. External Dependencies (CDN only)

| Library | Purpose | CDN |
|---|---|---|
| Dexie.js v4 | IndexedDB wrapper | unpkg.com |
| Chart.js v4 | Donut chart for stats | cdn.jsdelivr.net |
| Lucide Icons | Modern icon set | unpkg.com |
| Google Fonts (Inter, Outfit) | Typography | fonts.googleapis.com |

---

## 9. MVP Scope (v1.0)

### ✅ In Scope
- Full CRUD for wardrobe items with image upload
- Search, filter, and sort
- Outfit builder (click-to-select)
- Random outfit generator
- Dashboard with category breakdown chart
- Dark/Light theme toggle
- Fully responsive design
- Data persistence in IndexedDB

### ❌ Out of Scope (Future)
- User accounts / cloud sync
- AI-powered outfit recommendations
- Weather API integration
- Social sharing
- Import/export wardrobe data

---

## 10. Success Metrics

- User can add, edit, delete, and browse wardrobe items seamlessly
- Outfit builder allows combining at least 2-5 items into a named outfit
- App loads in under 2 seconds
- Works fully offline after first load
- UI receives a "wow" reaction on first impression

---

## 11. Approval

> **Please review this specification.** Type **"Approved"** to proceed to the development phase, or provide feedback for revisions.
