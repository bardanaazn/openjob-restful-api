const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const {
    createCompanySchema,
    updateCompanySchema,
} = require('../validators/companyValidator');

const createCompaniesRouter = (companiesService) => {
    const router = express.Router();

    router.post(
        '/',
        authMiddleware,
        validateMiddleware(createCompanySchema),
        async (req, res, next) => {
            try {
                const company = await companiesService.addCompany(req.body);
                return res.status(201).json({
                    status: 'success',
                    message: 'Company berhasil ditambahkan',
                    data: company,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.get('/', async (req, res, next) => {
        try {
            const companies = await companiesService.getAllCompanies();
            return res.status(200).json({
                status: 'success',
                data: {
                    companies,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/:id', async (req, res, next) => {
        try {
            const company = await companiesService.getCompanyById(req.params.id);
            return res.status(200).json({
                status: 'success',
                data: company,
            });
        } catch (error) {
            return next(error);
        }
    });

    router.put(
        '/:id',
        authMiddleware,
        validateMiddleware(updateCompanySchema),
        async (req, res, next) => {
            try {
                const company = await companiesService.updateCompanyById(
                    req.params.id,
                    req.body,
                );
                return res.status(200).json({
                    status: 'success',
                    message: 'Company berhasil diperbarui',
                    data: company,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.delete('/:id', authMiddleware, async (req, res, next) => {
        try {
            await companiesService.deleteCompanyById(req.params.id);
            return res.status(200).json({
                status: 'success',
                message: 'Company berhasil dihapus',
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createCompaniesRouter;