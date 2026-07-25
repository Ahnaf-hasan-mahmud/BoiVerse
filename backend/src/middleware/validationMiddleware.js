const { body, validationResult } = require('express-validator');

const validateRegister = [
    body('full_name').notEmpty().withMessage('full_name is required'),
    body('username')
        .notEmpty().withMessage('username is required')
        .isLength({ min: 3, max: 30 }).withMessage('username must be between 3 and 30 characters'),
    body('email')
        .notEmpty().withMessage('email is required')
        .isEmail().withMessage('email must be valid'),
    body('password')
        .notEmpty().withMessage('password is required')
        .isLength({ min: 8 }).withMessage('password must be at least 8 characters'),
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

const validateLogin = [
    body('email').notEmpty().withMessage('email is required'),
    body('password').notEmpty().withMessage('password is required'),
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
    validateRegister,
    validateLogin
};
