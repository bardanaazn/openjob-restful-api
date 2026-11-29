const AuthenticationError = require('../exceptions/AuthenticationError');
const TokenManager = require('../utils/TokenManager');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AuthenticationError('Autentikasi diperlukan'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return next(new AuthenticationError('Token tidak ditemukan'));
    }

    const decoded = TokenManager.verifyAccessToken(token);
    if (!decoded || !decoded.id) {
        return next(new AuthenticationError('Access token tidak valid atau sudah kedaluwarsa'));
    }

    req.auth = { id: decoded.id };
    return next();
};

module.exports = authMiddleware;