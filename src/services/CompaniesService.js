const { nanoid } = require('nanoid');
const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');

class CompaniesService {
    async addCompany({ name, location, description = null }) {
        const id = `company-${nanoid(16)}`;
        const query = {
            text: `INSERT INTO companies (id, name, location, description)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, location, description`,
            values: [id, name, location, description],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getAllCompanies() {
        const result = await pool.query(
            'SELECT id, name, location, description, created_at, updated_at FROM companies ORDER BY created_at ASC',
        );
        return result.rows;
    }

    async getCompanyById(id) {
        const query = {
            text: 'SELECT id, name, location, description, created_at, updated_at FROM companies WHERE id = $1',
            values: [id],
        };
        const result = await pool.query(query);

        if (!result.rows.length) {
            throw new NotFoundError('Company tidak ditemukan');
        }

        return result.rows[0];
    }

    async updateCompanyById(id, { name, location, description }) {
        const current = await this.getCompanyById(id);
        const nextName = name !== undefined ? name : current.name;
        const nextLocation = location !== undefined ? location : current.location;
        const nextDescription = description !== undefined ? description : current.description;

        const query = {
            text: `UPDATE companies
             SET name = $1, location = $2, description = $3, updated_at = CURRENT_TIMESTAMP
             WHERE id = $4
             RETURNING id, name, location, description`,
            values: [nextName, nextLocation, nextDescription, id],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async deleteCompanyById(id) {
        const query = {
            text: 'DELETE FROM companies WHERE id = $1 RETURNING id',
            values: [id],
        };
        const result = await pool.query(query);

        if (!result.rows.length) {
            throw new NotFoundError('Company tidak ditemukan');
        }
    }
}

module.exports = CompaniesService;