const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

const createProfileRouter = (profileService) => {
    const router = express.Router();

    router.get('/', authMiddleware, async (req, res, next) => {
        try {
            const user = await profileService.getProfile(req.auth.id);
            return res.status(200).json({
                status: 'success',
                data: user,
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/applications', authMiddleware, async (req, res, next) => {
        try {
            const applications = await profileService.getProfileApplications(
                req.auth.id,
            );
            return res.status(200).json({
                status: 'success',
                data: {
                    applications,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/bookmarks', authMiddleware, async (req, res, next) => {
        try {
            const bookmarks = await profileService.getProfileBookmarks(req.auth.id);
            return res.status(200).json({
                status: 'success',
                data: {
                    bookmarks,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createProfileRouter;