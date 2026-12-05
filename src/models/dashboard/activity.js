import db from '../db.js';

// Combines recent events from several tables into one timeline
const getRecentActivity = async (limit = 50) => {
  const sql = `
    SELECT * FROM (
      SELECT h.changed_at AS occurred_at,
             'Status change' AS type,
             CASE WHEN h.old_status IS NULL
                  THEN 'Request #' || h.request_id || ' submitted'
                  ELSE 'Request #' || h.request_id || ': ' || h.old_status || ' → ' || h.new_status
             END AS summary,
             u.first_name || ' ' || u.last_name AS actor,
             '/dashboard/requests/' || h.request_id AS link
      FROM request_status_history h
      LEFT JOIN users u ON h.changed_by = u.user_id

      UNION ALL

      SELECT n.created_at, 'Note',
             'Note added to request #' || n.request_id,
             u.first_name || ' ' || u.last_name,
             '/dashboard/requests/' || n.request_id
      FROM service_notes n
      LEFT JOIN users u ON n.author_id = u.user_id

      UNION ALL

      SELECT r.created_at, 'Review',
             r.rating || '-star review on ' || v.year || ' ' || v.make || ' ' || v.model,
             u.first_name || ' ' || u.last_name,
             '/vehicle/' || v.vehicle_id
      FROM reviews r
      JOIN users u ON r.user_id = u.user_id
      JOIN vehicles v ON r.vehicle_id = v.vehicle_id

      UNION ALL

      SELECT m.created_at, 'Contact message',
             m.subject,
             m.name,
             '/dashboard/messages#message-' || m.message_id
      FROM contact_messages m

      UNION ALL

      SELECT u.created_at, 'New account',
             u.email,
             u.first_name || ' ' || u.last_name,
             '/dashboard/users'
      FROM users u
    ) AS activity
    ORDER BY occurred_at DESC
    LIMIT $1
  `;
  const result = await db.query(sql, [limit]);
  return result.rows;
};

export { getRecentActivity };