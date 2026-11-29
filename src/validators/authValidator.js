const Joi = require('joi');

const loginSchema = Joi.object({
    email: Joi.string().required(),
    password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required(),
});

const deleteAuthSchema = Joi.object({
    refreshToken: Joi.string().required(),
});

module.exports = {
    loginSchema,
    refreshTokenSchema,
    deleteAuthSchema,
};