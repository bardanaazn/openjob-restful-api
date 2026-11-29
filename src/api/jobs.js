const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { createJobSchema, updateJobSchema } = require('../validators/jobValidator');

const createJobsRouter = (jobsService) => {
    const router = express.Router();

    router.post(
        '/',
        authMiddleware,
        validateMiddleware(createJobSchema),
        async (req, res, next) => {
            try {
                const job = await jobsService.addJob(req.body);
                return res.status(201).json({
                    status: 'success',
                    message: 'Job berhasil ditambahkan',
                    data: job,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.get('/', async (req, res, next) => {
        try {
            const title = req.query.title || '';
            const companyName = req.query['company-name'] || '';

            const jobs = await jobsService.getJobs({ title, companyName });
            return res.status(200).json({
                status: 'success',
                data: {
                    jobs,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/company/:companyId', async (req, res, next) => {
        try {
            const jobs = await jobsService.getJobsByCompanyId(req.params.companyId);
            return res.status(200).json({
                status: 'success',
                data: {
                    jobs,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/category/:categoryId', async (req, res, next) => {
        try {
            const jobs = await jobsService.getJobsByCategoryId(req.params.categoryId);
            return res.status(200).json({
                status: 'success',
                data: {
                    jobs,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/:id', async (req, res, next) => {
        try {
            const job = await jobsService.getJobById(req.params.id);
            return res.status(200).json({
                status: 'success',
                data: job,
            });
        } catch (error) {
            return next(error);
        }
    });

    router.put(
        '/:id',
        authMiddleware,
        validateMiddleware(updateJobSchema),
        async (req, res, next) => {
            try {
                const job = await jobsService.updateJobById(req.params.id, req.body);
                return res.status(200).json({
                    status: 'success',
                    message: 'Job berhasil diperbarui',
                    data: job,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.delete('/:id', authMiddleware, async (req, res, next) => {
        try {
            await jobsService.deleteJobById(req.params.id);
            return res.status(200).json({
                status: 'success',
                message: 'Job berhasil dihapus',
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createJobsRouter;