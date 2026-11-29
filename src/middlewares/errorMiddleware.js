const ClientError = require('../exceptions/ClientError');

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
    if (err instanceof ClientError) {
        return res.status(err.statusCode).json({
            status: 'failed',
            message: err.message,
        });
    }

    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            status: 'failed',
            message: 'Format JSON tidak valid',
        });
    }

    // Handle PostgreSQL unique violation (23505) atau invalid input syntax (22P02)
    if (err.code === '23505') {
        return res.status(400).json({
            status: 'failed',
            message: 'Data sudah terdaftar atau melanggar aturan unik',
        });
    }

    if (err.code === '22P02') {
        return res.status(400).json({
            status: 'failed',
            message: 'Format data tidak valid',
        });
    }

    console.error(err);
    return res.status(500).json({
        status: 'failed',
        message: 'Terjadi kegagalan pada server kami',
    });
};

module.exports = errorMiddleware;