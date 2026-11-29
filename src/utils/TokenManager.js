const jwt = require('jsonwebtoken');
const InvariantError = require('../exceptions/InvariantError');

const ACCESS_TOKEN_AGE = 3 * 60 * 60; // 3 jam dalam detik

const TokenManager = {
    generateAccessToken(payload) {
        return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, {
            expiresIn: ACCESS_TOKEN_AGE,
        });
    },

    generateRefreshToken(payload) {
        return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY);
    },

    verifyAccessToken(token) {
        try {
            return jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
        } catch (error) {
            return null;
        }
    },

    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, process.env.REFRESH_TOKEN_KEY);
        } catch (error) {
            throw new InvariantError('Refresh token tidak valid');
        }
    },
};

module.exports = TokenManager;