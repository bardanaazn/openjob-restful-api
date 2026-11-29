const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const {
    loginSchema,
    refreshTokenSchema,
    deleteAuthSchema,
} = require('../validators/authValidator');
const TokenManager = require('../utils/TokenManager');

const createAuthenticationsRouter = (authenticationsService, usersService) => {
    const router = express.Router();

    router.post(
        '/',
        validateMiddleware(loginSchema),
        async (req, res, next) => {
            try {
                const { email, password } = req.body;
                const userId = await usersService.verifyUserCredential(email, password);

                const accessToken = TokenManager.generateAccessToken({ id: userId });
                const refreshToken = TokenManager.generateRefreshToken({ id: userId });

                await authenticationsService.addRefreshToken(refreshToken);

                return res.status(200).json({
                    status: 'success',
                    message: 'Autentikasi berhasil',
                    data: {
                        accessToken,
                        refreshToken,
                    },
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.put(
        '/',
        validateMiddleware(refreshTokenSchema),
        async (req, res, next) => {
            try {
                const { refreshToken } = req.body;
                const payload = TokenManager.verifyRefreshToken(refreshToken);
                await authenticationsService.verifyRefreshToken(refreshToken);

                const accessToken = TokenManager.generateAccessToken({ id: payload.id });

                return res.status(200).json({
                    status: 'success',
                    message: 'Access token berhasil diperbarui',
                    data: {
                        accessToken,
                    },
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.delete(
        '/',
        authMiddleware,
        validateMiddleware(deleteAuthSchema),
        async (req, res, next) => {
            try {
                const { refreshToken } = req.body;
                TokenManager.verifyRefreshToken(refreshToken);
                await authenticationsService.verifyRefreshToken(refreshToken);
                await authenticationsService.deleteRefreshToken(refreshToken);

                return res.status(200).json({
                    status: 'success',
                    message: 'Refresh token berhasil dihapus',
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    return router;
};

module.exports = createAuthenticationsRouter;