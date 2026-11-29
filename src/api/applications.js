const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const {
    createApplicationSchema,
    updateApplicationStatusSchema,
} = require('../validators/applicationValidator');

const createApplicationsRouter = (applicationsService) => {
    const router = express.Router();

    router.post(
        '/',
        authMiddleware,
        validateMiddleware(createApplicationSchema),
        async (req, res, next) => {
            try {
                const application = await applicationsService.addApplication(req.body);
                return res.status(201).json({
                    status: 'success',
                    message: 'Lamaran berhasil dikirim',
                    data: application,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.get('/', authMiddleware, async (req, res, next) => {
        try {
            const applications = await applicationsService.getAllApplications();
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

    router.get('/user/:userId', authMiddleware, async (req, res, next) => {
        try {
            const applications = await applicationsService.getApplicationsByUserId(
                req.params.userId,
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

    router.get('/job/:jobId', authMiddleware, async (req, res, next) => {
        try {
            const applications = await applicationsService.getApplicationsByJobId(
                req.params.jobId,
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

    router.get('/:id', authMiddleware, async (req, res, next) => {
        try {
            const application = await applicationsService.getApplicationById(
                req.params.id,
            );
            return res.status(200).json({
                status: 'success',
                data: application,
            });
        } catch (error) {
            return next(error);
        }
    });

    router.put(
        '/:id',
        authMiddleware,
        validateMiddleware(updateApplicationStatusSchema),
        async (req, res, next) => {
            try {
                const application = await applicationsService.updateApplicationStatus(
                    req.params.id,
                    req.body,
                );
                return res.status(200).json({
                    status: 'success',
                    message: 'Status lamaran berhasil diperbarui',
                    data: application,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.delete('/:id', authMiddleware, async (req, res, next) => {
        try {
            await applicationsService.deleteApplicationById(req.params.id);
            return res.status(200).json({
                status: 'success',
                message: 'Lamaran berhasil dihapus',
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createApplicationsRouter;