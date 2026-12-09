import AppError from '../errors/AppError.js';
const errorHandler = (err, req, res, next) => {
    let error = err;

    if (err instanceof SyntaxError && err.status === 400) {
        error = new AppError('Invalid JSON body', 400, 'INVALID_JSON');
    }

    if (err.name === 'ValidationError' || err.name === 'CastError') {
        error = new AppError(err.message || 'Invalid data', 400, 'BAD_REQUEST');
    }

    if (err.code === 11000) {
        error = new AppError('Duplicate resource', 409, 'CONFLICT');
    }

    if (!(error instanceof AppError)) {
        error = new AppError('Internal Server Error', 500, 'SERVER_ERROR');
    }

    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        statusCode,
        message: error.message || 'Internal Server Error',
        details: error.details || null,
    });
};

export default errorHandler;