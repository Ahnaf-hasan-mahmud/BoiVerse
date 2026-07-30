const pool = require('../config/db');

/**
 * Reusable helper to create a notification.
 * Designed to easily support WebSocket emission later.
 */
const createNotification = async (userId, type, title, message, referenceId) => {
    const [result] = await pool.execute(
        `INSERT INTO notifications 
         (user_id, type, title, message, reference_id, is_read, created_at) 
         VALUES (?, ?, ?, ?, ?, false, NOW())`,
        [userId, type, title, message, referenceId || null]
    );

    const notificationData = {
        notification_id: result.insertId,
        user_id: userId,
        type,
        title,
        message,
        reference_id: referenceId,
        is_read: false,
        created_at: new Date()
    };

    // Emit notification via Socket.IO
    const { sendToUser } = require('../socket');
    sendToUser(userId, 'new_notification', notificationData);
    return notificationData;
};

const getNotifications = async (userId, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const [rows] = await pool.execute(
        `SELECT notification_id, user_id, type, title, message, reference_id, is_read, created_at 
         FROM notifications 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [userId, String(limit), String(offset)]
    );

    const [[{ total_count }]] = await pool.execute(
        'SELECT COUNT(*) as total_count FROM notifications WHERE user_id = ?',
        [userId]
    );

    return {
        notifications: rows,
        pagination: {
            total_items: total_count,
            current_page: page,
            total_pages: Math.ceil(total_count / limit),
            items_per_page: limit
        }
    };
};

const getUnreadCount = async (userId) => {
    const [[{ unread_count }]] = await pool.execute(
        'SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = false',
        [userId]
    );
    return unread_count;
};

const markAsRead = async (userId, notificationId) => {
    const [notifications] = await pool.execute(
        'SELECT user_id, is_read FROM notifications WHERE notification_id = ?',
        [notificationId]
    );

    if (notifications.length === 0) {
        throw new Error('Notification not found.');
    }

    if (notifications[0].user_id !== userId) {
        throw new Error('Unauthorized to modify this notification.');
    }

    if (!notifications[0].is_read) {
        await pool.execute(
            'UPDATE notifications SET is_read = true WHERE notification_id = ?',
            [notificationId]
        );
    }
};

const markAllAsRead = async (userId) => {
    await pool.execute(
        'UPDATE notifications SET is_read = true WHERE user_id = ? AND is_read = false',
        [userId]
    );
};

const deleteNotification = async (userId, notificationId) => {
    const [notifications] = await pool.execute(
        'SELECT user_id FROM notifications WHERE notification_id = ?',
        [notificationId]
    );

    if (notifications.length === 0) {
        throw new Error('Notification not found.');
    }

    if (notifications[0].user_id !== userId) {
        throw new Error('Unauthorized to modify this notification.');
    }

    await pool.execute(
        'DELETE FROM notifications WHERE notification_id = ?',
        [notificationId]
    );
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
