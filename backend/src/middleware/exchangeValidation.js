const { body, param, validationResult } = require('express-validator');

const validateCreateRequest = [
    body('requested_book_id').isInt().withMessage('requested_book_id must be an integer'),
    body('offered_book_id').isInt().withMessage('offered_book_id must be an integer'),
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
    param('id').isInt().withMessage('Exchange request ID must be an integer'),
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
    validateCreateRequest,
    validateRequestId
};
