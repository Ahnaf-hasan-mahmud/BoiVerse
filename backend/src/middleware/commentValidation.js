const { body, param, validationResult } = require('express-validator');

const validateCreateComment = [
    param('postId').isInt().withMessage('postId must be an integer'),
    body('content')
        .isString()
        .trim()
        .isLength({ min: 1, max: 1000 }).withMessage('content must be between 1 and 1000 characters'),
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

const validateUpdateComment = [
    param('id').isInt().withMessage('commentId must be an integer'),
    body('content')
        .isString()
        .trim()
        .isLength({ min: 1, max: 1000 }).withMessage('content must be between 1 and 1000 characters'),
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
    param('postId').isInt().withMessage('postId must be an integer'),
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

const validateCommentId = [
    param('id').isInt().withMessage('commentId must be an integer'),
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
    validateCreateComment,
    validateUpdateComment,
    validatePostId,
    validateCommentId
};
