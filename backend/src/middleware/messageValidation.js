const { body, param, validationResult } = require('express-validator');

const validateCreateMessage = [
    body('request_id').isInt().withMessage('request_id must be an integer'),
    body('message')
        .isString()
        .trim()
        .isLength({ min: 1, max: 1000 }).withMessage('message must be between 1 and 1000 characters'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation Error',
                error: errors.array()
            });
        }
        next();
    }
];

const validateRequestId = [
    param('requestId').isInt().withMessage('requestId must be an integer'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation Error',
                error: errors.array()
            });
        }
        next();
    }
];

const validateMessageId = [
    param('messageId').isInt().withMessage('messageId must be an integer'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation Error',
                error: errors.array()
            });
        }
        next();
    }
];

module.exports = {
    validateCreateMessage,
    validateRequestId,
    validateMessageId
};
