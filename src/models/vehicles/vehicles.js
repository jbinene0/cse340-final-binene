import db, { pool } from '../db.js';

/**
 * Get featured, available vehicles for the home page,
 * with their category name and primary image (if any).
 */
const getFeaturedVehicles = async () => {
  const sql = `
    SELECT v.vehicle_id, v.make, v.model, v.year, v.price, v.mileage,
           c.name AS category,
           vi.image_url, vi.alt_text
    FROM vehicles v
    LEFT JOIN categories c ON v.category_id = c.category_id
    LEFT JOIN vehicle_images vi ON vi.vehicle_id = v.vehicle_id AND vi.is_primary = TRUE
    WHERE v.is_featured = TRUE AND v.is_available = TRUE
    ORDER BY v.created_at DESC
    LIMIT 6
  `;
  const result = await db.query(sql);
  return result.rows;
};

/**
 * Get one vehicle by ID, with its category name.
 * Returns undefined if no vehicle has that ID.
 */
const getVehicleById = async (vehicleId) => {
  const sql = `
    SELECT v.*, c.name AS category
    FROM vehicles v
    LEFT JOIN categories c ON v.category_id = c.category_id
    WHERE v.vehicle_id = $1
  `;
  const result = await db.query(sql, [vehicleId]);
  return result.rows[0];
};

/**
 * Get all images for a vehicle, primary image first.
 */
const getVehicleImages = async (vehicleId) => {
  const sql = `
    SELECT image_url, alt_text, is_primary
    FROM vehicle_images
    WHERE vehicle_id = $1
    ORDER BY is_primary DESC, image_id
  `;
  const result = await db.query(sql, [vehicleId]);
  return result.rows;
};

const getVehiclesByCategory = async (categoryId) => {
  const sql = `
    SELECT v.vehicle_id, v.make, v.model, v.year, v.price, v.mileage,
           c.name AS category,
           vi.image_url, vi.alt_text
    FROM vehicles v
    JOIN categories c ON v.category_id = c.category_id
    LEFT JOIN vehicle_images vi ON vi.vehicle_id = v.vehicle_id AND vi.is_primary = TRUE
    WHERE v.category_id = $1 AND v.is_available = TRUE
    ORDER BY v.year DESC
  `;
  const result = await db.query(sql, [categoryId]);
  return result.rows;
};

// Staff: every vehicle, including sold ones
const getAllVehiclesAdmin = async () => {
  const sql = `
    SELECT v.vehicle_id, v.make, v.model, v.year, v.price, v.mileage,
           v.is_available, v.is_featured, c.name AS category
    FROM vehicles v
    LEFT JOIN categories c ON v.category_id = c.category_id
    ORDER BY v.created_at DESC
  `;
  const result = await db.query(sql);
  return result.rows;
};

// Runs fn inside a transaction and always releases the connection
const withTransaction = async (fn) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// Replaces the vehicle's primary image, or removes it when imageUrl is empty
const savePrimaryImage = async (client, vehicleId, imageUrl, altText) => {
  await client.query(
    'DELETE FROM vehicle_images WHERE vehicle_id = $1 AND is_primary = TRUE',
    [vehicleId]
  );
  if (imageUrl) {
    await client.query(
      `INSERT INTO vehicle_images (vehicle_id, image_url, alt_text, is_primary)
       VALUES ($1, $2, $3, TRUE)`,
      [vehicleId, imageUrl, altText]
    );
  }
};

// Vehicle and its primary image are saved together (all or nothing)
const createVehicle = async (data) => withTransaction(async (client) => {
  const result = await client.query(
    `INSERT INTO vehicles (category_id, make, model, year, price, mileage, description, is_available, is_featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING vehicle_id`,
    [
      data.categoryId, data.make, data.model, data.year, data.price,
      data.mileage, data.description, data.isAvailable, data.isFeatured
    ]
  );
  const vehicle = result.rows[0];
  await savePrimaryImage(client, vehicle.vehicle_id, data.imageUrl, data.imageAlt);
  return vehicle;
});

// Returns undefined if no vehicle has that ID
const updateVehicle = async (vehicleId, data) => withTransaction(async (client) => {
  const result = await client.query(
    `UPDATE vehicles
     SET category_id = $1, make = $2, model = $3, year = $4, price = $5,
         mileage = $6, description = $7, is_available = $8, is_featured = $9,
         updated_at = NOW()
     WHERE vehicle_id = $10
     RETURNING vehicle_id`,
    [
      data.categoryId, data.make, data.model, data.year, data.price,
      data.mileage, data.description, data.isAvailable, data.isFeatured,
      vehicleId
    ]
  );
  if (result.rowCount === 0) return undefined;
  await savePrimaryImage(client, vehicleId, data.imageUrl, data.imageAlt);
  return result.rows[0];
});

// Images and reviews are removed too (ON DELETE CASCADE)
const deleteVehicle = async (vehicleId) => {
  const result = await db.query(
    'DELETE FROM vehicles WHERE vehicle_id = $1 RETURNING vehicle_id',
    [vehicleId]
  );
  return result.rows[0];
};

export {
  getFeaturedVehicles, getVehicleById, getVehicleImages, getVehiclesByCategory,
  getAllVehiclesAdmin, createVehicle, updateVehicle, deleteVehicle
};