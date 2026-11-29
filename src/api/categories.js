const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { categorySchema } = require('../validators/categoryValidator');

const createCategoriesRouter = (categoriesService) => {
    const router = express.Router();

    router.post(
        '/',
        authMiddleware,
        validateMiddleware(categorySchema),
        async (req, res, next) => {
            try {
                const category = await categoriesService.addCategory(req.body);
                return res.status(201).json({
                    status: 'success',
                    message: 'Category berhasil ditambahkan',
                    data: category,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.get('/', async (req, res, next) => {
        try {
            const categories = await categoriesService.getAllCategories();
            return res.status(200).json({
                status: 'success',
                data: {
                    categories,
                },
            });
        } catch (error) {
            return next(error);
        }
    });

    router.get('/:id', async (req, res, next) => {
        try {
            const category = await categoriesService.getCategoryById(req.params.id);
            return res.status(200).json({
                status: 'success',
                data: category,
            });
        } catch (error) {
            return next(error);
        }
    });

    router.put(
        '/:id',
        authMiddleware,
        validateMiddleware(categorySchema),
        async (req, res, next) => {
            try {
                const category = await categoriesService.updateCategoryById(
                    req.params.id,
                    req.body,
                );
                return res.status(200).json({
                    status: 'success',
                    message: 'Category berhasil diperbarui',
                    data: category,
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.delete('/:id', authMiddleware, async (req, res, next) => {
        try {
            await categoriesService.deleteCategoryById(req.params.id);
            return res.status(200).json({
                status: 'success',
                message: 'Category berhasil dihapus',
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createCategoriesRouter;