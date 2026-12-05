import { body, validationResult, matchedData } from 'express-validator';
import {
  getCategoriesWithCounts, getCategoryByName,
  createCategory, renameCategory, deleteCategory
} from '../../models/vehicles/categories.js';
import { parseId } from '../../utils/parse-id.js';

const categoryValidation = [
  body('name').trim()
    .notEmpty().withMessage('Category name is required.')
    .isLength({ max: 50 }).withMessage('Category name must be 50 characters or fewer.')
    .matches(/^[A-Za-z0-9 -]+$/).withMessage('Use only letters, numbers, spaces, and hyphens.')
    .custom(async (name, { req }) => {
      const existing = await getCategoryByName(name);
      const editingId = parseId(req.params.id);
      if (existing && existing.category_id !== editingId) {
        throw new Error('A category with that name already exists.');
      }
    })
];

const renderCategories = async (res, status, { errors = [], message = '' } = {}) => {
  const categories = await getCategoriesWithCounts();
  res.status(status).render('dashboard/categories/list', {
    title: 'Manage Categories', categories, errors, message
  });
};

const categoriesPage = async (req, res) => {
  const messages = { added: 'Category added.', renamed: 'Category renamed.', deleted: 'Category deleted.' };
  await renderCategories(res, 200, { message: messages[req.query.done] || '' });
};

const addCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderCategories(res, 400, { errors: errors.array() });
  }
  await createCategory(matchedData(req).name);
  res.redirect('/dashboard/categories?done=added');
};

const editCategory = async (req, res, next) => {
  const categoryId = parseId(req.params.id);
  if (!categoryId) return next();

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return renderCategories(res, 400, { errors: errors.array() });
  }

  const updated = await renameCategory(categoryId, matchedData(req).name);
  if (!updated) return next();
  res.redirect('/dashboard/categories?done=renamed');
};

const removeCategory = async (req, res, next) => {
  const categoryId = parseId(req.params.id);
  if (!categoryId) return next();

  const deleted = await deleteCategory(categoryId);
  if (!deleted) return next();
  res.redirect('/dashboard/categories?done=deleted');
};

export { categoryValidation, categoriesPage, addCategory, editCategory, removeCategory };