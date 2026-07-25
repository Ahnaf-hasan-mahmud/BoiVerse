const notificationService = require('../services/notificationService');

const getNotifications = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        
        let page = parseInt(req.query.page, 10);
        let limit = parseInt(req.query.limit, 10);

        if (isNaN(page) || page < 1) page = 1;
        if (isNaN(limit) || limit < 1) limit = 10;
        // Cap limit to a reasonable number
        if (limit > 100) limit = 100;

        const data = await notificationService.getNotifications(userId, page, limit);

        res.status(200).json({
            success: true,
            message: 'Notifications retrieved successfully.',
            data
        });
    } catch (error) {
        next(error);
    }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const unread_count = await notificationService.getUnreadCount(userId);

        res.status(200).json({
            success: true,
            message: 'Unread count retrieved successfully.',
            data: { unread_count }
        });
    } catch (error) {
        next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const notificationId = req.params.id;

        await notificationService.markAsRead(userId, notificationId);

        res.status(200).json({
            success: true,
            message: 'Notification marked as read.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Notification not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to modify this notification.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        const userId = req.user.user_id;

        await notificationService.markAllAsRead(userId);

        res.status(200).json({
            success: true,
            message: 'All notifications marked as read.',
            data: null
        });
    } catch (error) {
        next(error);
    }
};

const deleteNotification = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const notificationId = req.params.id;

        await notificationService.deleteNotification(userId, notificationId);

        res.status(200).json({
            success: true,
            message: 'Notification deleted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Notification not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to modify this notification.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
