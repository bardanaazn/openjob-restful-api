const express = require('express');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { registerUserSchema } = require('../validators/userValidator');

const createUsersRouter = (usersService) => {
    const router = express.Router();

    router.post(
        '/',
        validateMiddleware(registerUserSchema),
        async (req, res, next) => {
            try {
                const user = await usersService.addUser(req.body);
                return res.status(201).json({
                    status: 'success',
                    message: 'User berhasil didaftarkan',
                    data: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                    },
                });
            } catch (error) {
                return next(error);
            }
        },
    );

    router.get('/:id', async (req, res, next) => {
        try {
            const user = await usersService.getUserById(req.params.id);
            return res.status(200).json({
                status: 'success',
                data: user,
            });
        } catch (error) {
            return next(error);
        }
    });

    return router;
};

module.exports = createUsersRouter;