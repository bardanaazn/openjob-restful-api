const { nanoid } = require('nanoid');
const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');
const InvariantError = require('../exceptions/InvariantError');

class JobsService {
    async addJob({
        company_id,
        category_id,
        title,
        description,
        job_type,
        experience_level,
        location_type,
        location_city = null,
        salary_min = null,
        salary_max = null,
        is_salary_visible = false,
        status = 'open',
    }) {
        const companyCheck = await pool.query(
            'SELECT id FROM companies WHERE id = $1',
            [company_id],
        );
        if (!companyCheck.rows.length) {
            throw new InvariantError('Company tidak ditemukan');
        }

        const categoryCheck = await pool.query(
            'SELECT id FROM categories WHERE id = $1',
            [category_id],
        );
        if (!categoryCheck.rows.length) {
            throw new InvariantError('Category tidak ditemukan');
        }

        const id = `job-${nanoid(16)}`;
        const query = {
            text: `INSERT INTO jobs (
              id, company_id, category_id, title, description,
              job_type, experience_level, location_type, location_city,
              salary_min, salary_max, is_salary_visible, status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            RETURNING id, company_id, category_id, title, description,
                      job_type, experience_level, location_type, location_city,
                      salary_min, salary_max, is_salary_visible, status`,
            values: [
                id,
                company_id,
                category_id,
                title,
                description,
                job_type,
                experience_level,
                location_type,
                location_city,
                salary_min,
                salary_max,
                is_salary_visible,
                status,
            ],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getJobs({ title, companyName }) {
        const conditions = [];
        const values = [];

        if (title && title.trim() !== '') {
            values.push(`%${title.trim()}%`);
            conditions.push(`LOWER(j.title) LIKE LOWER($${values.length})`);
        }

        if (companyName && companyName.trim() !== '') {
            values.push(`%${companyName.trim()}%`);
            conditions.push(`LOWER(c.name) LIKE LOWER($${values.length})`);
        }

        let sql = `
      SELECT
        j.id, j.company_id, j.category_id, j.title, j.description,
        j.job_type, j.experience_level, j.location_type, j.location_city,
        j.salary_min, j.salary_max, j.is_salary_visible, j.status,
        j.created_at, j.updated_at,
        c.name AS company_name, c.location AS company_location,
        cat.name AS category_name
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      JOIN categories cat ON j.category_id = cat.id
    `;

        if (conditions.length > 0) {
            sql += ` WHERE ${conditions.join(' AND ')}`;
        }

        sql += ' ORDER BY j.created_at ASC';

        const result = await pool.query(sql, values);
        return result.rows;
    }

    async getJobById(id) {
        const query = {
            text: `
        SELECT
          j.id, j.company_id, j.category_id, j.title, j.description,
          j.job_type, j.experience_level, j.location_type, j.location_city,
          j.salary_min, j.salary_max, j.is_salary_visible, j.status,
          j.created_at, j.updated_at,
          c.name AS company_name, c.location AS company_location,
          cat.name AS category_name
        FROM jobs j
        JOIN companies c ON j.company_id = c.id
        JOIN categories cat ON j.category_id = cat.id
        WHERE j.id = $1
      `,
            values: [id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Job tidak ditemukan');
        }

        return result.rows[0];
    }

    async getJobsByCompanyId(companyId) {
        const query = {
            text: `
        SELECT
          j.id, j.company_id, j.category_id, j.title, j.description,
          j.job_type, j.experience_level, j.location_type, j.location_city,
          j.salary_min, j.salary_max, j.is_salary_visible, j.status,
          j.created_at, j.updated_at,
          c.name AS company_name, c.location AS company_location,
          cat.name AS category_name
        FROM jobs j
        JOIN companies c ON j.company_id = c.id
        JOIN categories cat ON j.category_id = cat.id
        WHERE j.company_id = $1
        ORDER BY j.created_at ASC
      `,
            values: [companyId],
        };

        const result = await pool.query(query);
        return result.rows;
    }

    async getJobsByCategoryId(categoryId) {
        const query = {
            text: `
        SELECT
          j.id, j.company_id, j.category_id, j.title, j.description,
          j.job_type, j.experience_level, j.location_type, j.location_city,
          j.salary_min, j.salary_max, j.is_salary_visible, j.status,
          j.created_at, j.updated_at,
          c.name AS company_name, c.location AS company_location,
          cat.name AS category_name
        FROM jobs j
        JOIN companies c ON j.company_id = c.id
        JOIN categories cat ON j.category_id = cat.id
        WHERE j.category_id = $1
        ORDER BY j.created_at ASC
      `,
            values: [categoryId],
        };

        const result = await pool.query(query);
        return result.rows;
    }

    async updateJobById(id, payload) {
        const current = await this.getJobById(id);

        const nextCompanyId = payload.company_id !== undefined ? payload.company_id : current.company_id;
        const nextCategoryId = payload.category_id !== undefined ? payload.category_id : current.category_id;
        const nextTitle = payload.title !== undefined ? payload.title : current.title;
        const nextDescription = payload.description !== undefined ? payload.description : current.description;
        const nextJobType = payload.job_type !== undefined ? payload.job_type : current.job_type;
        const nextExperienceLevel = payload.experience_level !== undefined
            ? payload.experience_level
            : current.experience_level;
        const nextLocationType = payload.location_type !== undefined ? payload.location_type : current.location_type;
        const nextLocationCity = payload.location_city !== undefined ? payload.location_city : current.location_city;
        const nextSalaryMin = payload.salary_min !== undefined ? payload.salary_min : current.salary_min;
        const nextSalaryMax = payload.salary_max !== undefined ? payload.salary_max : current.salary_max;
        const nextIsSalaryVisible = payload.is_salary_visible !== undefined
            ? payload.is_salary_visible
            : current.is_salary_visible;
        const nextStatus = payload.status !== undefined ? payload.status : current.status;

        const query = {
            text: `
        UPDATE jobs
        SET
          company_id = $1, category_id = $2, title = $3, description = $4,
          job_type = $5, experience_level = $6, location_type = $7, location_city = $8,
          salary_min = $9, salary_max = $10, is_salary_visible = $11, status = $12,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $13
        RETURNING id, company_id, category_id, title, description,
                  job_type, experience_level, location_type, location_city,
                  salary_min, salary_max, is_salary_visible, status
      `,
            values: [
                nextCompanyId,
                nextCategoryId,
                nextTitle,
                nextDescription,
                nextJobType,
                nextExperienceLevel,
                nextLocationType,
                nextLocationCity,
                nextSalaryMin,
                nextSalaryMax,
                nextIsSalaryVisible,
                nextStatus,
                id,
            ],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async deleteJobById(id) {
        const query = {
            text: 'DELETE FROM jobs WHERE id = $1 RETURNING id',
            values: [id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Job tidak ditemukan');
        }
    }
}

module.exports = JobsService;