const { nanoid } = require('nanoid');
const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');
const InvariantError = require('../exceptions/InvariantError');

class ApplicationsService {
    async addApplication({ user_id, job_id, status = 'pending' }) {
        const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [user_id]);
        if (!userCheck.rows.length) {
            throw new InvariantError('User tidak ditemukan');
        }

        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1', [job_id]);
        if (!jobCheck.rows.length) {
            throw new InvariantError('Job tidak ditemukan');
        }

        const id = `app-${nanoid(16)}`;
        const query = {
            text: `
        INSERT INTO applications (id, user_id, job_id, status)
        VALUES ($1, $2, $3, $4)
        RETURNING id, user_id, job_id, status, created_at, updated_at
      `,
            values: [id, user_id, job_id, status || 'pending'],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getAllApplications() {
        const query = `
      SELECT
        a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
        j.title AS job_title, j.job_type, j.location_type,
        c.name AS company_name,
        u.name AS applicant_name, u.email AS applicant_email
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN companies c ON j.company_id = c.id
      JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at ASC
    `;

        const result = await pool.query(query);
        return result.rows;
    }

    async getApplicationById(id) {
        const query = {
            text: `
        SELECT
          a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
          j.title AS job_title, j.job_type, j.location_type,
          c.name AS company_name,
          u.name AS applicant_name, u.email AS applicant_email
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN companies c ON j.company_id = c.id
        JOIN users u ON a.user_id = u.id
        WHERE a.id = $1
      `,
            values: [id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Application tidak ditemukan');
        }

        return result.rows[0];
    }

    async getApplicationsByUserId(userId) {
        const query = {
            text: `
        SELECT
          a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
          j.title AS job_title, j.job_type, j.location_type,
          c.name AS company_name
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN companies c ON j.company_id = c.id
        WHERE a.user_id = $1
        ORDER BY a.created_at ASC
      `,
            values: [userId],
        };

        const result = await pool.query(query);
        return result.rows;
    }

    async getApplicationsByJobId(jobId) {
        const query = {
            text: `
        SELECT
          a.id, a.user_id, a.job_id, a.status, a.created_at, a.updated_at,
          u.name AS applicant_name, u.email AS applicant_email
        FROM applications a
        JOIN users u ON a.user_id = u.id
        WHERE a.job_id = $1
        ORDER BY a.created_at ASC
      `,
            values: [jobId],
        };

        const result = await pool.query(query);
        return result.rows;
    }

    async updateApplicationStatus(id, { status }) {
        const query = {
            text: `
        UPDATE applications
        SET status = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id, user_id, job_id, status, updated_at
      `,
            values: [status, id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Application tidak ditemukan');
        }

        return result.rows[0];
    }

    async deleteApplicationById(id) {
        const query = {
            text: 'DELETE FROM applications WHERE id = $1 RETURNING id',
            values: [id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Application tidak ditemukan');
        }
    }
}

module.exports = ApplicationsService;