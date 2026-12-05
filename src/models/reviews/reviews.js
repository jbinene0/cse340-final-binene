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

// Only returns the review if it belongs to this user
const getReviewForUser = async (reviewId, userId) => {
  const sql = `
    SELECT r.review_id, r.vehicle_id, r.rating, r.body,
           v.year, v.make, v.model
    FROM reviews r
    JOIN vehicles v ON r.vehicle_id = v.vehicle_id
    WHERE r.review_id = $1 AND r.user_id = $2
  `;
  const result = await db.query(sql, [reviewId, userId]);
  return result.rows[0];
};

const updateReview = async ({ reviewId, userId, rating, body }) => {
  const sql = `
    UPDATE reviews
    SET rating = $1, body = $2, updated_at = NOW()
    WHERE review_id = $3 AND user_id = $4
    RETURNING vehicle_id
  `;
  const result = await db.query(sql, [rating, body, reviewId, userId]);
  return result.rows[0];
};

const deleteReview = async (reviewId, userId) => {
  const sql = `
    DELETE FROM reviews
    WHERE review_id = $1 AND user_id = $2
    RETURNING vehicle_id
  `;
  const result = await db.query(sql, [reviewId, userId]);
  return result.rows[0];
};

// Staff: every review with vehicle and author
const getAllReviews = async () => {
  const sql = `
    SELECT r.review_id, r.rating, r.body, r.created_at,
           u.first_name, u.last_name,
           v.vehicle_id, v.year, v.make, v.model
    FROM reviews r
    JOIN users u ON r.user_id = u.user_id
    JOIN vehicles v ON r.vehicle_id = v.vehicle_id
    ORDER BY r.created_at DESC
  `;
  const result = await db.query(sql);
  return result.rows;
};

// Staff: delete any review (no ownership check, protected by role middleware)
const deleteReviewById = async (reviewId) => {
  const result = await db.query(
    'DELETE FROM reviews WHERE review_id = $1 RETURNING review_id',
    [reviewId]
  );
  return result.rows[0];
};

export { getReviewsByVehicle, createReview, getReviewForUser, updateReview, deleteReview, getAllReviews, deleteReviewById };