const { param, validationResult } = require('express-validator');

const validateNotificationId = [
    param('id').isInt().withMessage('Notification ID must be an integer'),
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
    validateNotificationId
};
