
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID';
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value already exists';
    }

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = err.message;
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
        statusCode = 400;
        message = 'Image size must not exceed 5 MB';
    }

    if (err.name === 'MulterError') {
        statusCode = 400;
        message = err.message;
    }

    res.status(statusCode).json({
        success: false,
        message: message
    });
};

module.exports = errorMiddleware;
