import db, { pool } from '../db.js';

const SERVICE_TYPES = ['Oil Change', 'Tire Rotation', 'Brake Service', 'Inspection', 'Diagnostics', 'Other'];

// Creates the request AND its first history entry together (all or nothing)
const createServiceRequest = async ({ userId, vehicleInfo, serviceType, description }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO service_requests (user_id, vehicle_info, service_type, description)
       VALUES ($1, $2, $3, $4)
       RETURNING request_id, status`,
      [userId, vehicleInfo, serviceType, description || null]
    );
    const { request_id, status } = result.rows[0];

    await client.query(
      `INSERT INTO request_status_history (request_id, old_status, new_status, changed_by)
       VALUES ($1, NULL, $2, $3)`,
      [request_id, status, userId]
    );

    await client.query('COMMIT');
    return request_id;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getRequestsByUser = async (userId) => {
  const sql = `
    SELECT request_id, vehicle_info, service_type, status, created_at, updated_at
    FROM service_requests
    WHERE user_id = $1
    ORDER BY created_at DESC
  `;
  const result = await db.query(sql, [userId]);
  return result.rows;
};

export { SERVICE_TYPES, createServiceRequest, getRequestsByUser };