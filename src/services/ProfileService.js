const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');

class ProfileService {
    async getProfile(userId) {
        const query = {
            text: `
        SELECT id, name, email, role, created_at, updated_at
        FROM users
        WHERE id = $1
      `,
            values: [userId],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('User tidak ditemukan');
        }

        return result.rows[0];
    }

    async getProfileApplications(userId) {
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

    async getProfileBookmarks(userId) {
        const query = {
            text: `
        SELECT
          b.id, b.user_id, b.job_id, b.created_at,
          j.title AS job_title, j.job_type, j.location_type, j.status AS job_status,
          c.name AS company_name
        FROM bookmarks b
        JOIN jobs j ON b.job_id = j.id
        JOIN companies c ON j.company_id = c.id
        WHERE b.user_id = $1
        ORDER BY b.created_at ASC
      `,
            values: [userId],
        };

        const result = await pool.query(query);
        return result.rows;
    }
}

module.exports = ProfileService;