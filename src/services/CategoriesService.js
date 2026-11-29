const { nanoid } = require('nanoid');
const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');

class CategoriesService {
    async addCategory({ name }) {
        const id = `category-${nanoid(16)}`;
        const query = {
            text: `INSERT INTO categories (id, name)
             VALUES ($1, $2)
             RETURNING id, name`,
            values: [id, name],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getAllCategories() {
        const result = await pool.query(
            'SELECT id, name, created_at, updated_at FROM categories ORDER BY created_at ASC',
        );
        return result.rows;
    }

    async getCategoryById(id) {
        const query = {
            text: 'SELECT id, name, created_at, updated_at FROM categories WHERE id = $1',
            values: [id],
        };
        const result = await pool.query(query);

        if (!result.rows.length) {
            throw new NotFoundError('Category tidak ditemukan');
        }

        return result.rows[0];
    }

    async updateCategoryById(id, { name }) {
        const query = {
            text: `UPDATE categories
             SET name = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING id, name`,
            values: [name, id],
        };
        const result = await pool.query(query);

        if (!result.rows.length) {
            throw new NotFoundError('Category tidak ditemukan');
        }

        return result.rows[0];
    }

    async deleteCategoryById(id) {
        const query = {
            text: 'DELETE FROM categories WHERE id = $1 RETURNING id',
            values: [id],
        };
        const result = await pool.query(query);

        if (!result.rows.length) {
            throw new NotFoundError('Category tidak ditemukan');
        }
    }
}

module.exports = CategoriesService;