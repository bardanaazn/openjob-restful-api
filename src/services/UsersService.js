const { nanoid } = require('nanoid');
const bcrypt = require('bcryptjs');
const pool = require('../utils/pool');
const InvariantError = require('../exceptions/InvariantError');
const NotFoundError = require('../exceptions/NotFoundError');
const AuthenticationError = require('../exceptions/AuthenticationError');

class UsersService {
    async addUser({ name, email, password, role = 'user' }) {
        const existing = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email],
        );

        if (existing.rows.length > 0) {
            throw new InvariantError('Email sudah digunakan');
        }

        const id = `user-${nanoid(16)}`;
        const hashedPassword = await bcrypt.hash(password, 10);
        const userRole = role || 'user';

        const query = {
            text: `INSERT INTO users (id, name, email, password, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, role`,
            values: [id, name, email, hashedPassword, userRole],
        };

        const result = await pool.query(query);
        return result.rows[0];
    }

    async getUserById(id) {
        const query = {
            text: 'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
            values: [id],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('User tidak ditemukan');
        }

        return result.rows[0];
    }

    async verifyUserCredential(email, password) {
        const query = {
            text: 'SELECT id, password FROM users WHERE email = $1',
            values: [email],
        };

        const result = await pool.query(query);
        if (!result.rows.length) {
            throw new AuthenticationError('Kredensial yang Anda berikan salah');
        }

        const { id, password: hashedPassword } = result.rows[0];
        const isMatch = await bcrypt.compare(password, hashedPassword);

        if (!isMatch) {
            throw new AuthenticationError('Kredensial yang Anda berikan salah');
        }

        return id;
    }
}

module.exports = UsersService;