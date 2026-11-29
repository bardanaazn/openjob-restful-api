const Joi = require('joi');

const registerUserSchema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().optional(),
});

module.exports = {
    registerUserSchema,
};