import db from '../db.js';

const getReviewsByVehicle = async (vehicleId) => {
  const sql = `
    SELECT r.review_id, r.user_id, r.rating, r.body, r.created_at, r.updated_at,
           u.first_name
    FROM reviews r
    JOIN users u ON r.user_id = u.user_id
    WHERE r.vehicle_id = $1
    ORDER BY r.created_at DESC
  `;
  const result = await db.query(sql, [vehicleId]);
  return result.rows;
};

// Returns undefined if this user already reviewed this vehicle
const createReview = async ({ vehicleId, userId, rating, body }) => {
  const sql = `
    INSERT INTO reviews (vehicle_id, user_id, rating, body)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, vehicle_id) DO NOTHING
    RETURNING review_id
  `;
  const result = await db.query(sql, [vehicleId, userId, rating, body]);
  return result.rows[0];
};

export { getReviewsByVehicle, createReview };