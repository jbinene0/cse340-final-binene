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

// Only returns the request if it belongs to this user
const getRequestForUser = async (requestId, userId) => {
  const sql = `
    SELECT request_id, vehicle_info, service_type, description, status, created_at, updated_at
    FROM service_requests
    WHERE request_id = $1 AND user_id = $2
  `;
  const result = await db.query(sql, [requestId, userId]);
  return result.rows[0];
};

const getRequestHistory = async (requestId) => {
  const sql = `
    SELECT h.old_status, h.new_status, h.changed_at,
           u.first_name AS changed_by_name
    FROM request_status_history h
    LEFT JOIN users u ON h.changed_by = u.user_id
    WHERE h.request_id = $1
    ORDER BY h.changed_at, h.history_id
  `;
  const result = await db.query(sql, [requestId]);
  return result.rows;
};

const getRequestNotes = async (requestId) => {
  const sql = `
    SELECT n.note, n.created_at,
           u.first_name AS author_name
    FROM service_notes n
    LEFT JOIN users u ON n.author_id = u.user_id
    WHERE n.request_id = $1
    ORDER BY n.created_at
  `;
  const result = await db.query(sql, [requestId]);
  return result.rows;
};

export {
  SERVICE_TYPES, createServiceRequest, getRequestsByUser, getRequestForUser, getRequestHistory, getRequestNotes };