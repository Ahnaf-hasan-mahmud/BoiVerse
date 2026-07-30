const fs = require('fs');

const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    // Clean up uploaded file if an error occurs downstream
    if (req.file && req.file.path) {
        fs.promises.unlink(req.file.path).catch(e => {
            if (e.code !== 'ENOENT') console.error('Failed to clean up orphaned upload:', e);
        });
    }

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message: message,
        error: process.env.NODE_ENV === 'development' ? err.stack : null
    });
};

module.exports = errorHandler;
