import db, { pool } from '../db.js';

const STATUSES = ['Submitted', 'In Progress', 'Completed'];

// All requests, optionally filtered by status
const getAllRequests = async (status) => {
  const params = [];
  let where = '';
  if (status) {
    params.push(status);
    where = 'WHERE sr.status = $1';
  }
  const sql = `
    SELECT sr.request_id, sr.vehicle_info, sr.service_type, sr.status,
           sr.created_at, sr.updated_at,
           u.first_name, u.last_name
    FROM service_requests sr
    JOIN users u ON sr.user_id = u.user_id
    ${where}
    ORDER BY sr.created_at DESC
  `;
  const result = await db.query(sql, params);
  return result.rows;
};

const getRequestById = async (requestId) => {
  const sql = `
    SELECT sr.*, u.first_name, u.last_name, u.email
    FROM service_requests sr
    JOIN users u ON sr.user_id = u.user_id
    WHERE sr.request_id = $1
  `;
  const result = await db.query(sql, [requestId]);
  return result.rows[0];
};

// Changes status AND records history together. Returns null if the request doesn't exist.
const updateRequestStatus = async ({ requestId, newStatus, staffId }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const current = await client.query(
      'SELECT status FROM service_requests WHERE request_id = $1 FOR UPDATE',
      [requestId]
    );
    if (current.rowCount === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const oldStatus = current.rows[0].status;
    if (oldStatus === newStatus) {
      await client.query('ROLLBACK');
      return { changed: false };
    }

    await client.query(
      'UPDATE service_requests SET status = $1, updated_at = NOW() WHERE request_id = $2',
      [newStatus, requestId]
    );
    await client.query(
      `INSERT INTO request_status_history (request_id, old_status, new_status, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [requestId, oldStatus, newStatus, staffId]
    );

    await client.query('COMMIT');
    return { changed: true };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const addNote = async ({ requestId, authorId, note }) => {
  const sql = `
    INSERT INTO service_notes (request_id, author_id, note)
    VALUES ($1, $2, $3)
  `;
  await db.query(sql, [requestId, authorId, note]);
};

const countOpenRequests = async () => {
  const result = await db.query(
    "SELECT COUNT(*)::int AS count FROM service_requests WHERE status <> 'Completed'"
  );
  return result.rows[0].count;
};

export { STATUSES, getAllRequests, getRequestById, updateRequestStatus, addNote, countOpenRequests };