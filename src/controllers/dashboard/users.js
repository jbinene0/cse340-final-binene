import { body, validationResult, matchedData } from 'express-validator';
import {
  ASSIGNABLE_ROLES, getAllUsers, updateUserRole, deleteUser, endUserSessions
} from '../../models/users/users.js';
import { parseId } from '../../utils/parse-id.js';

const roleValidation = [
  body('role').isIn(ASSIGNABLE_ROLES).withMessage('Choose a valid role.')
];

const renderUsers = async (res, status, { errors = [], message = '' } = {}) => {
  const users = await getAllUsers();
  res.status(status).render('dashboard/users/list', {
    title: 'Manage Users', users, roles: ASSIGNABLE_ROLES, errors, message
  });
};

const usersPage = async (req, res) => {
  const messages = { role: 'Role updated. That user has been signed out.', deleted: 'User deleted.' };
  await renderUsers(res, 200, { message: messages[req.query.done] || '' });
};

const changeRole = async (req, res, next) => {
  const userId = parseId(req.params.id);
  if (!userId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderUsers(res, 400, { errors: errors.array() });
  }

  const updated = await updateUserRole(userId, matchedData(req).role);
  if (!updated) return next();

  await endUserSessions(userId);
  res.redirect('/dashboard/users?done=role');
};

const removeUser = async (req, res, next) => {
  const userId = parseId(req.params.id);
  if (!userId) return next();

  const deleted = await deleteUser(userId);
  if (!deleted) return next();

  await endUserSessions(userId);
  res.redirect('/dashboard/users?done=deleted');
};

export { roleValidation, usersPage, changeRole, removeUser };