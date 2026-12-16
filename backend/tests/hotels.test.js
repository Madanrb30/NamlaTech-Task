const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { validateHotelInput } = require('../src/utils/validation');
const { pool } = require('../src/config/db');
const app = require('../src/app');

test('validateHotelInput rejects missing required fields and out-of-range coordinates', () => {
  const result = validateHotelInput(
    {
      title: 'Hi',
      description: 'Short',
      latitude: '120',
      longitude: '-200',
      price: '0',
    },
    { requireImage: true, hasFile: false }
  );

  assert.equal(result.isValid, false);
  assert.ok(result.errors.title);
  assert.ok(result.errors.description);
  assert.ok(result.errors.latitude);
  assert.ok(result.errors.longitude);
  assert.ok(result.errors.price);
  assert.ok(result.errors.image);
});

test('validateHotelInput accepts valid hotel input', () => {
  const result = validateHotelInput(
    {
      title: 'Grand Marina Bay Resort',
      description: 'Luxury waterfront hotel with infinity pool and harbor views.',
      latitude: '13.0827',
      longitude: '80.2707',
      price: '185.5',
    },
    { requireImage: true, hasFile: true }
  );

  assert.equal(result.isValid, true);
  assert.deepEqual(result.values, {
    title: 'Grand Marina Bay Resort',
    description: 'Luxury waterfront hotel with infinity pool and harbor views.',
    latitude: 13.0827,
    longitude: 80.2707,
    price: 185.5,
  });
});

test('GET /api/hotels passes native SQL filters and pagination to pg pool', async () => {
  const originalQuery = pool.query.bind(pool);
  const recordedQueries = [];

  pool.query = async (sql, params) => {
    recordedQueries.push({ sql, params });
    if (sql.includes('COUNT(*)')) {
      return { rows: [{ total: 1 }] };
    }
    return {
      rows: [
        {
          id: 1,
          title: 'Grand Marina Bay Resort',
          description: 'Luxury waterfront hotel with infinity pool.',
          latitude: 13.0827,
          longitude: 80.2707,
          price: 185,
          image_path: '/uploads/seed-hotel-1.svg',
        },
      ],
    };
  };

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const res = await fetch(
      `http://127.0.0.1:${port}/api/hotels?title=Marina&minPrice=100&maxPrice=250&limit=5&offset=0`
    );
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.total, 1);
    assert.equal(body.hotels.length, 1);
    assert.equal(body.hotels[0].title, 'Grand Marina Bay Resort');
    assert.equal(recordedQueries.length, 2);
    assert.deepEqual(recordedQueries[0].params, ['%Marina%', 100, 250]);
    assert.deepEqual(recordedQueries[1].params, ['%Marina%', 100, 250, 5, 0]);
  } finally {
    pool.query = originalQuery;
    await new Promise((resolve) => server.close(resolve));
  }
});
