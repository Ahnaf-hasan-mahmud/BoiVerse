const express = require('express');
const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateNotificationId } = require('../middleware/notificationValidation');

const router = express.Router();

// All notification routes require authentication
router.use(authenticate);

// Specific routes before parameterized
router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/read-all', markAllAsRead);

router.patch('/:id/read', validateNotificationId, markAsRead);
router.delete('/:id', validateNotificationId, deleteNotification);

module.exports = router;
