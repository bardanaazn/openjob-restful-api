const Joi = require('joi');

const createApplicationSchema = Joi.object({
    user_id: Joi.string().required(),
    job_id: Joi.string().required(),
    status: Joi.string().optional(),
});

const updateApplicationStatusSchema = Joi.object({
    status: Joi.string().required(),
});

module.exports = {
    createApplicationSchema,
    updateApplicationStatusSchema,
};