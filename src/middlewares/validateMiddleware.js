const InvariantError = require('../exceptions/InvariantError');

const validateMiddleware = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: false,
    });

    if (error) {
        const message = error.details.map((detail) => detail.message).join(', ');
        return next(new InvariantError(message));
    }

    req.body = value;
    return next();
};

module.exports = validateMiddleware;