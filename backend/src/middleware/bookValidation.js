const { body, validationResult } = require('express-validator');

const validateAddBook = [
    body('title').notEmpty().withMessage('title is required').trim(),
    body('author').notEmpty().withMessage('author is required').trim(),
    body('genre').notEmpty().withMessage('genre is required').trim(),
    body('book_condition').notEmpty().withMessage('book_condition is required').trim(),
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

const validateUpdateBook = [
    body('title').optional().trim().notEmpty().withMessage('title cannot be empty'),
    body('author').optional().trim().notEmpty().withMessage('author cannot be empty'),
    body('genre').optional().trim().notEmpty().withMessage('genre cannot be empty'),
    body('book_condition').optional().trim().notEmpty().withMessage('book_condition cannot be empty'),
    body('availability').optional().trim().notEmpty().withMessage('availability cannot be empty'),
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
    validateAddBook,
    validateUpdateBook
};
