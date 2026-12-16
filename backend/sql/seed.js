require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool, ensureSchema } = require('../src/config/db');
const { uploadsDir } = require('../src/middleware/upload');

const SAMPLE_HOTELS = [
  {
    title: 'Marina Bay Coromandel Palace, Chennai',
    description:
      'Coastal luxury stay along Marina Beach offering Bay of Bengal views, rooftop infinity pool, authentic Chettinad and South Indian filter coffee lounge, and quick access to Mylapore.',
    latitude: 13.05,
    longitude: 80.2824,
    price: 7800.0,
    colors: ['#1d4ed8', '#38bdf8'],
    tag: 'Chennai Coast',
  },
  {
    title: 'Shore Temple Seaside Resort, Mahabalipuram',
    description:
      'Beachfront heritage resort steps from the UNESCO Pallava Shore Temple, featuring private garden cottages, sea-breeze dining, Ayurvedic wellness spa, and sunrise shore walks.',
    latitude: 12.6165,
    longitude: 80.1927,
    price: 9200.0,
    colors: ['#0369a1', '#7dd3fc'],
    tag: 'Mahabalipuram',
  },
  {
    title: 'Nilgiri Tea Estate Bungalow, Ooty',
    description:
      'Restored colonial planter bungalow overlooking misty Nilgiri tea slopes with wood-burning fireplaces, botanical garden lawns, Nilgiri tea tastings, and guided Doddabetta trails.',
    latitude: 11.4102,
    longitude: 76.695,
    price: 5400.0,
    colors: ['#047857', '#34d399'],
    tag: 'Nilgiris Hills',
  },
  {
    title: 'Meenakshi Heritage Courtyard, Madurai',
    description:
      'Traditional Tamil courtyard hotel near Meenakshi Amman Temple featuring Athangudi tile floors, carved teak pillars, pure vegetarian banana-leaf dining, and cultural evening walks.',
    latitude: 9.9195,
    longitude: 78.1193,
    price: 3200.0,
    colors: ['#be123c', '#fda4af'],
    tag: 'Madurai Temple City',
  },
  {
    title: 'Kodaikanal Pine Mist Retreat',
    description:
      'Tranquil hillside suites nestled beside Kodai Lake and Coaker’s Walk, offering valley-view balconies, bonfire evenings, homemade chocolates, and scenic forest cycling.',
    latitude: 10.2381,
    longitude: 77.4892,
    price: 6500.0,
    colors: ['#0f766e', '#5eead4'],
    tag: 'Kodaikanal',
  },
  {
    title: 'Chettinad Mansion Residency, Karaikudi',
    description:
      'Grand 19th-century Chettiar heritage palatial home restored with Burma teak halls, open-air verandas, authentic Karaikudi spice cuisine, and village craft tours.',
    latitude: 10.0735,
    longitude: 78.78,
    price: 4800.0,
    colors: ['#b45309', '#fbbf24'],
    tag: 'Chettinad Heritage',
  },
  {
    title: 'Kovai Garden Business Suites, Coimbatore',
    description:
      'Modern executive hotel in Race Course Road offering spacious work-ready suites, South Indian tiffin buffet, high-speed Wi-Fi, and easy transit to Isha and Marudhamalai.',
    latitude: 11.0168,
    longitude: 76.9558,
    price: 3100.0,
    colors: ['#4338ca', '#818cf8'],
    tag: 'Coimbatore',
  },
  {
    title: 'Triveni Sangam Oceanfront Inn, Kanyakumari',
    description:
      'Comfortable sea-facing rooms overlooking Vivekananda Rock Memorial and the confluence of three seas, featuring sunrise terrace views and fresh coastal seafood.',
    latitude: 8.0883,
    longitude: 77.5385,
    price: 2650.0,
    colors: ['#1e3a8a', '#60a5fa'],
    tag: 'Kanyakumari',
  },
];

function createSeedSvg(hotel, index) {
  const [c1, c2] = hotel.colors;
  const safeTitle = hotel.title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeTag = hotel.tag.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420" role="img" aria-label="${safeTitle}">
  <defs>
    <linearGradient id="g${index}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
  </defs>
  <rect width="640" height="420" fill="url(#g${index})" />
  <circle cx="540" cy="85" r="56" fill="rgba(255,255,255,0.16)" />
  <rect x="64" y="130" width="512" height="220" rx="14" fill="rgba(255,255,255,0.14)" />
  <path d="M120 350 V180 L230 140 V350 Z" fill="rgba(255,255,255,0.28)" />
  <path d="M230 350 V115 L410 115 V350 Z" fill="rgba(255,255,255,0.38)" />
  <path d="M410 350 V165 L520 190 V350 Z" fill="rgba(255,255,255,0.24)" />
  <rect x="260" y="145" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="315" y="145" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="260" y="190" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="315" y="190" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="260" y="235" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="315" y="235" width="36" height="28" rx="4" fill="rgba(255,255,255,0.65)" />
  <rect x="292" y="290" width="52" height="60" rx="6" fill="rgba(255,255,255,0.8)" />
  <rect x="36" y="34" width="160" height="30" rx="15" fill="rgba(15,23,42,0.45)" />
  <text x="116" y="54" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#ffffff">${safeTag}</text>
  <text x="320" y="392" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff">${safeTitle}</text>
</svg>`;
}

async function seed() {
  const forceReset = process.argv.includes('--reset');

  try {
    await ensureSchema();

    if (forceReset) {
      await pool.query('TRUNCATE TABLE hotels RESTART IDENTITY');
      console.log('Cleared existing hotel rows for reseed.');
    } else {
      const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM hotels');
      if (rows[0].count > 0) {
        console.log(`Database already has ${rows[0].count} hotel(s). Skipping seed. Use --reset to replace.`);
        process.exit(0);
      }
    }

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    for (let i = 0; i < SAMPLE_HOTELS.length; i += 1) {
      const hotel = SAMPLE_HOTELS[i];
      const filename = `seed-hotel-${i + 1}.svg`;
      const filePath = path.join(uploadsDir, filename);
      fs.writeFileSync(filePath, createSeedSvg(hotel, i + 1), 'utf8');

      await pool.query(
        `INSERT INTO hotels (title, description, latitude, longitude, price, image_path)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          hotel.title,
          hotel.description,
          hotel.latitude,
          hotel.longitude,
          hotel.price,
          `/uploads/${filename}`,
        ]
      );
    }

    console.log(`Seeded ${SAMPLE_HOTELS.length} Tamil Nadu sample hotels into PostgreSQL.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
