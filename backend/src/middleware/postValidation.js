const { body, param, validationResult } = require('express-validator');

const validateCreatePost = [
    body('content')
        .optional()
        .trim()
        .isLength({ max: 3000 }).withMessage('content must not exceed 3000 characters'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation Error',
                error: errors.array()
            });
        }
        
        if (!req.body.content && !req.file) {
            return res.status(400).json({
                success: false,
                message: 'Post must contain either content or an image.',
                error: null
            });
        }
        
        next();
    }
];

const validateUpdatePost = [
    body('content')
        .optional()
        .trim()
        .isLength({ max: 3000 }).withMessage('content must not exceed 3000 characters'),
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

const validatePostId = [
    param('id').isInt().withMessage('Post ID must be an integer'),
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
    validateCreatePost,
    validateUpdatePost,
    validatePostId
};
