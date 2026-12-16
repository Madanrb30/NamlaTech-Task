const { pool } = require('../config/db');

/**
 * Native SQL queries for hotels table (no ORM).
 */
async function insertHotel({ title, description, latitude, longitude, price, imagePath }) {
  const sql = `
    INSERT INTO hotels (title, description, latitude, longitude, price, image_path)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, title, description, latitude, longitude, price::float8 AS price, image_path, created_at, updated_at
  `;
  const { rows } = await pool.query(sql, [title, description, latitude, longitude, price, imagePath]);
  return rows[0];
}

async function findHotelById(id) {
  const sql = `
    SELECT id, title, description, latitude, longitude, price::float8 AS price, image_path, created_at, updated_at
    FROM hotels
    WHERE id = $1
  `;
  const { rows } = await pool.query(sql, [id]);
  return rows[0] || null;
}

async function findHotels({ title = '', minPrice = null, maxPrice = null, limit = 5, offset = 0, sort = 'newest' }) {
  const conditions = [];
  const params = [];

  if (title && title.trim() !== '') {
    params.push(`%${title.trim()}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  if (minPrice !== null && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    params.push(Number(minPrice));
    conditions.push(`price >= $${params.length}`);
  }

  if (maxPrice !== null && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    params.push(Number(maxPrice));
    conditions.push(`price <= $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    newest: 'created_at DESC, id DESC',
    price_asc: 'price ASC, id DESC',
    price_desc: 'price DESC, id DESC',
    title_asc: 'title ASC, id DESC',
  };
  const orderBy = sortMap[sort] || sortMap.newest;

  const countSql = `SELECT COUNT(*)::int AS total FROM hotels ${whereClause}`;
  const countResult = await pool.query(countSql, params);
  const total = countResult.rows[0]?.total ?? 0;

  const dataParams = [...params, limit, offset];
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const dataSql = `
    SELECT id, title, description, latitude, longitude, price::float8 AS price, image_path, created_at, updated_at
    FROM hotels
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  const { rows } = await pool.query(dataSql, dataParams);

  return {
    hotels: rows,
    total,
    limit,
    offset,
  };
}

async function updateHotelById(id, { title, description, latitude, longitude, price, imagePath }) {
  const sql = `
    UPDATE hotels
    SET title = $1,
        description = $2,
        latitude = $3,
        longitude = $4,
        price = $5,
        image_path = $6,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
    RETURNING id, title, description, latitude, longitude, price::float8 AS price, image_path, created_at, updated_at
  `;
  const { rows } = await pool.query(sql, [title, description, latitude, longitude, price, imagePath, id]);
  return rows[0] || null;
}

async function deleteHotelById(id) {
  const sql = `
    DELETE FROM hotels
    WHERE id = $1
    RETURNING id, title, image_path
  `;
  const { rows } = await pool.query(sql, [id]);
  return rows[0] || null;
}

module.exports = {
  insertHotel,
  findHotelById,
  findHotels,
  updateHotelById,
  deleteHotelById,
};
