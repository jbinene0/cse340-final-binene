import db from '../db.js';

const saveContactMessage = async ({ name, email, subject, message }) => {
  const sql = `
    INSERT INTO contact_messages (name, email, subject, message)
    VALUES ($1, $2, $3, $4)
  `;
  await db.query(sql, [name, email, subject, message]);
};

const getContactMessages = async () => {
  const sql = `
    SELECT message_id, name, email, subject, message, is_read, created_at
    FROM contact_messages
    ORDER BY created_at DESC
  `;
  const result = await db.query(sql);
  return result.rows;
};

const toggleMessageRead = async (messageId) => {
  const result = await db.query(
    'UPDATE contact_messages SET is_read = NOT is_read WHERE message_id = $1 RETURNING message_id',
    [messageId]
  );
  return result.rows[0];
};

const countUnreadMessages = async () => {
  const result = await db.query('SELECT COUNT(*)::int AS count FROM contact_messages WHERE is_read = FALSE');
  return result.rows[0].count;
};

export { saveContactMessage, getContactMessages, toggleMessageRead, countUnreadMessages };