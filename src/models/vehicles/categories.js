import db from '../db.js';

const getAllCategories = async () => {
  const result = await db.query('SELECT category_id, name FROM categories ORDER BY name');
  return result.rows;
};

// Case-insensitive lookup so /category/trucks matches "Trucks"
const getCategoryByName = async (name) => {
  const sql = 'SELECT category_id, name FROM categories WHERE LOWER(name) = LOWER($1)';
  const result = await db.query(sql, [name]);
  return result.rows[0];
};

// Owner: categories with how many vehicles use each one
const getCategoriesWithCounts = async () => {
  const sql = `
    SELECT c.category_id, c.name, COUNT(v.vehicle_id)::int AS vehicle_count
    FROM categories c
    LEFT JOIN vehicles v ON v.category_id = c.category_id
    GROUP BY c.category_id, c.name
    ORDER BY c.name
  `;
  const result = await db.query(sql);
  return result.rows;
};

const createCategory = async (name) => {
  await db.query('INSERT INTO categories (name) VALUES ($1)', [name]);
};

const renameCategory = async (categoryId, name) => {
  const result = await db.query(
    'UPDATE categories SET name = $1 WHERE category_id = $2 RETURNING category_id',
    [name, categoryId]
  );
  return result.rows[0];
};

// Vehicles in this category become uncategorized (ON DELETE SET NULL)
const deleteCategory = async (categoryId) => {
  const result = await db.query(
    'DELETE FROM categories WHERE category_id = $1 RETURNING category_id',
    [categoryId]
  );
  return result.rows[0];
};

export {
  getAllCategories, getCategoryByName, getCategoriesWithCounts,
  createCategory, renameCategory, deleteCategory
};