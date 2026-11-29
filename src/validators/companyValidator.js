const Joi = require('joi');

const createCompanySchema = Joi.object({
    name: Joi.string().required(),
    location: Joi.string().required(),
    description: Joi.string().allow('', null).optional(),
});

const updateCompanySchema = Joi.object({
    name: Joi.string().optional(),
    location: Joi.string().optional(),
    description: Joi.string().allow('', null).optional(),
});

module.exports = {
    createCompanySchema,
    updateCompanySchema,
};