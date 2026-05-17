// db.js — IndexedDB setup with Dexie.js
const db = new Dexie('WardrobeIQ');

db.version(1).stores({
  clothes: '++id, name, category, color, season, brand, isFavorite, dateAdded',
  outfits: '++id, name, dateCreated'
});

// Seed some demo data if database is empty
async function seedDemoData() {
  const count = await db.clothes.count();
  if (count > 0) return;

  const demoItems = [
    {
      name: 'Classic White Tee',
      category: 'Tops',
      color: '#FFFFFF',
      season: ['Spring', 'Summer', 'All Season'],
      brand: 'Uniqlo',
      price: 15,
      imageData: '',
      isFavorite: true,
      timesWorn: 12,
      dateAdded: new Date('2026-01-15'),
      lastWorn: new Date('2026-05-10')
    },
    {
      name: 'Slim Fit Jeans',
      category: 'Bottoms',
      color: '#1a3a5c',
      season: ['All Season'],
      brand: 'Levi\'s',
      price: 65,
      imageData: '',
      isFavorite: true,
      timesWorn: 20,
      dateAdded: new Date('2025-11-20'),
      lastWorn: new Date('2026-05-16')
    },
    {
      name: 'Black Leather Jacket',
      category: 'Outerwear',
      color: '#1a1a1a',
      season: ['Fall', 'Winter'],
      brand: 'Zara',
      price: 120,
      imageData: '',
      isFavorite: true,
      timesWorn: 8,
      dateAdded: new Date('2025-10-05'),
      lastWorn: new Date('2026-04-20')
    },
    {
      name: 'Navy Chinos',
      category: 'Bottoms',
      color: '#2c3e6b',
      season: ['Spring', 'Fall'],
      brand: 'H&M',
      price: 35,
      imageData: '',
      isFavorite: false,
      timesWorn: 6,
      dateAdded: new Date('2026-02-10'),
      lastWorn: new Date('2026-05-01')
    },
    {
      name: 'Running Sneakers',
      category: 'Shoes',
      color: '#e74c3c',
      season: ['All Season'],
      brand: 'Nike',
      price: 110,
      imageData: '',
      isFavorite: false,
      timesWorn: 15,
      dateAdded: new Date('2025-12-25'),
      lastWorn: new Date('2026-05-15')
    },
    {
      name: 'Floral Summer Dress',
      category: 'Dresses',
      color: '#f39ac7',
      season: ['Spring', 'Summer'],
      brand: 'ASOS',
      price: 45,
      imageData: '',
      isFavorite: true,
      timesWorn: 4,
      dateAdded: new Date('2026-03-01'),
      lastWorn: new Date('2026-05-05')
    },
    {
      name: 'Silver Watch',
      category: 'Accessories',
      color: '#C0C0C0',
      season: ['All Season'],
      brand: 'Casio',
      price: 80,
      imageData: '',
      isFavorite: false,
      timesWorn: 25,
      dateAdded: new Date('2025-08-15'),
      lastWorn: new Date('2026-05-16')
    },
    {
      name: 'Yoga Leggings',
      category: 'Activewear',
      color: '#2d2d2d',
      season: ['All Season'],
      brand: 'Lululemon',
      price: 98,
      imageData: '',
      isFavorite: false,
      timesWorn: 10,
      dateAdded: new Date('2026-01-20'),
      lastWorn: new Date('2026-05-12')
    },
    {
      name: 'Formal Blazer',
      category: 'Formal',
      color: '#2c3e50',
      season: ['Fall', 'Winter', 'Spring'],
      brand: 'Hugo Boss',
      price: 250,
      imageData: '',
      isFavorite: true,
      timesWorn: 3,
      dateAdded: new Date('2026-04-01'),
      lastWorn: new Date('2026-05-08')
    },
    {
      name: 'Canvas Tote Bag',
      category: 'Accessories',
      color: '#d4a574',
      season: ['All Season'],
      brand: 'Muji',
      price: 25,
      imageData: '',
      isFavorite: false,
      timesWorn: 18,
      dateAdded: new Date('2025-09-10'),
      lastWorn: new Date('2026-05-14')
    }
  ];

  await db.clothes.bulkAdd(demoItems);
}
