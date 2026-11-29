const { nanoid } = require('nanoid');
const pool = require('../utils/pool');
const NotFoundError = require('../exceptions/NotFoundError');
const InvariantError = require('../exceptions/InvariantError');

class BookmarksService {
    async addBookmark(userId, jobId) {
        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1', [jobId]);
        if (!jobCheck.rows.length) {
            throw new NotFoundError('Job tidak ditemukan');
        }

        const existing = await pool.query(
            'SELECT id FROM bookmarks WHERE user_id = $1 AND job_id = $2',
            [userId, jobId],
        );
        if (existing.rows.length > 0) {
            throw new InvariantError('Job sudah di-bookmark');
        }

        const id = `bookmark-${nanoid(16)}`;
        const query = {
            text: `
        INSERT INTO bookmarks (id, user_id, job_id)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, job_id, created_at
      `,
            values: [id, userId, jobId],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getBookmarksByUserId(userId) {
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

    async getBookmarkById(jobId, bookmarkId) {
        const query = {
            text: `
        SELECT id, user_id, job_id, created_at
        FROM bookmarks
        WHERE id = $1 AND job_id = $2
      `,
            values: [bookmarkId, jobId],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Bookmark tidak ditemukan');
        }

        return result.rows[0];
    }

    async deleteBookmark(userId, jobId) {
        const query = {
            text: `
        DELETE FROM bookmarks
        WHERE user_id = $1 AND job_id = $2
        RETURNING id
      `,
            values: [userId, jobId],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Bookmark tidak ditemukan');
        }
    }
}

module.exports = BookmarksService;