const { body, validationResult } = require('express-validator');

const validateUpdateProfile = [
    body('full_name')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('full_name must not exceed 100 characters'),
    body('location')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('location must not exceed 100 characters'),
    body('bio')
        .optional()
        .trim()
        .isLength({ max: 1000 }).withMessage('bio must not exceed 1000 characters'),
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
    validateUpdateProfile
};
