import db from '../db.js';

const ASSIGNABLE_ROLES = ['user', 'employee'];

const getAllUsers = async () => {
  const sql = `
    SELECT u.user_id, u.first_name, u.last_name, u.email, u.created_at, r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    ORDER BY r.role_name, u.last_name, u.first_name
  `;
  const result = await db.query(sql);
  return result.rows;
};

// Never touches owner accounts (the WHERE clause excludes them)
const updateUserRole = async (userId, roleName) => {
  const sql = `
    UPDATE users
    SET role_id = (SELECT role_id FROM roles WHERE role_name = $1)
    WHERE user_id = $2
      AND role_id <> (SELECT role_id FROM roles WHERE role_name = 'owner')
    RETURNING user_id
  `;
  const result = await db.query(sql, [roleName, userId]);
  return result.rows[0];
};

// Reviews and service requests go too (CASCADE); notes and history keep a NULL author (SET NULL)
const deleteUser = async (userId) => {
  const sql = `
    DELETE FROM users
    WHERE user_id = $1
      AND role_id <> (SELECT role_id FROM roles WHERE role_name = 'owner')
    RETURNING user_id
  `;
  const result = await db.query(sql, [userId]);
  return result.rows[0];
};

// Log the user out everywhere so role changes take effect immediately
const endUserSessions = async (userId) => {
  await db.query(
    `DELETE FROM "session" WHERE sess->'user'->>'userId' = $1`,
    [String(userId)]
  );
};

export { ASSIGNABLE_ROLES, getAllUsers, updateUserRole, deleteUser, endUserSessions };