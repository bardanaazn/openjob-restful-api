const Joi = require('joi');

const createJobSchema = Joi.object({
    company_id: Joi.string().required(),
    category_id: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    job_type: Joi.string().required(),
    experience_level: Joi.string().required(),
    location_type: Joi.string().required(),
    location_city: Joi.string().allow('', null).optional(),
    salary_min: Joi.number().integer().allow(null).optional(),
    salary_max: Joi.number().integer().allow(null).optional(),
    is_salary_visible: Joi.boolean().optional(),
    status: Joi.string().optional(),
});

const updateJobSchema = Joi.object({
    company_id: Joi.string().optional(),
    category_id: Joi.string().optional(),
    title: Joi.string().optional(),
    description: Joi.string().optional(),
    job_type: Joi.string().optional(),
    experience_level: Joi.string().optional(),
    location_type: Joi.string().optional(),
    location_city: Joi.string().allow('', null).optional(),
    salary_min: Joi.number().integer().allow(null).optional(),
    salary_max: Joi.number().integer().allow(null).optional(),
    is_salary_visible: Joi.boolean().optional(),
    status: Joi.string().optional(),
});

module.exports = {
    createJobSchema,
    updateJobSchema,
};