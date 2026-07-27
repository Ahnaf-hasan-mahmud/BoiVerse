const pool = require('../config/db');

const createMessage = async (senderId, requestId, messageText) => {
    // Verify exchange exists and get details
    const [requests] = await pool.execute(
        'SELECT requester_id, owner_id, status FROM exchange_requests WHERE request_id = ?',
        [requestId]
    );

    if (requests.length === 0) {
        throw new Error('Exchange request not found.');
    }

    const request = requests[0];

    // Verify user belongs to exchange
    if (request.requester_id !== senderId && request.owner_id !== senderId) {
        throw new Error('Unauthorized to message in this exchange.');
    }

    // Verify valid status
    const allowedStatuses = ['ACCEPTED'];
    if (!allowedStatuses.includes(request.status)) {
        throw new Error('Messaging is not allowed for this exchange status.');
    }

    // Determine receiver
    const receiverId = (senderId === request.requester_id) ? request.owner_id : request.requester_id;

    const [result] = await pool.execute(
        'INSERT INTO messages (request_id, sender_id, receiver_id, message, is_read, created_at) VALUES (?, ?, ?, ?, false, NOW())',
        [requestId, senderId, receiverId, messageText]
    );

    const messageId = result.insertId;

    // Return message data, designed for future WebSocket emission
    return {
        message_id: messageId,
        request_id: requestId,
        sender_id: senderId,
        receiver_id: receiverId,
        message: messageText,
        is_read: false,
        created_at: new Date()
    };
};

const getConversation = async (userId, requestId, page = 1, limit = 50) => {
    const offset = (page - 1) * limit;

    const [requests] = await pool.execute(
        'SELECT requester_id, owner_id FROM exchange_requests WHERE request_id = ?',
        [requestId]
    );

    if (requests.length === 0) {
        throw new Error('Exchange request not found.');
    }

    const request = requests[0];
    if (request.requester_id !== userId && request.owner_id !== userId) {
        throw new Error('Unauthorized to view this conversation.');
    }

    const [messages] = await pool.execute(
        'SELECT message_id, request_id, sender_id, receiver_id, message, is_read, created_at FROM messages WHERE request_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [requestId, String(limit), String(offset)]
    );

    return messages.reverse(); // Return in chronological order
};

const getConversations = async (userId) => {
    // Get all exchanges where user is involved, and find the latest message for each
    const [conversations] = await pool.execute(
        `SELECT 
            er.request_id,
            er.status,
            m.message_id AS last_message_id,
            m.message AS last_message,
            COALESCE(m.created_at, er.created_at) AS last_message_time,
            m.sender_id,
            IF(er.requester_id = ?, er.owner_id, er.requester_id) AS other_user_id,
            u.full_name AS other_user_name,
            u.username AS other_user_username,
            u.profile_picture AS other_user_picture,
            (SELECT COUNT(*) FROM messages 
             WHERE request_id = er.request_id 
             AND receiver_id = ? 
             AND is_read = false) AS unread_count
         FROM exchange_requests er
         JOIN users u ON u.user_id = IF(er.requester_id = ?, er.owner_id, er.requester_id)
         LEFT JOIN messages m ON m.request_id = er.request_id 
             AND m.message_id = (
                 SELECT MAX(message_id) 
                 FROM messages 
                 WHERE request_id = er.request_id
             )
         WHERE (er.requester_id = ? OR er.owner_id = ?)
         AND er.status != 'PENDING'
         ORDER BY COALESCE(m.created_at, er.created_at) DESC`,
        [userId, userId, userId, userId, userId]
    );

    return conversations;
};

const markAsRead = async (userId, messageId) => {
    const [messages] = await pool.execute(
        'SELECT receiver_id, is_read FROM messages WHERE message_id = ?',
        [messageId]
    );

    if (messages.length === 0) {
        throw new Error('Message not found.');
    }

    if (messages[0].receiver_id !== userId) {
        throw new Error('Unauthorized to mark this message as read.');
    }

    if (!messages[0].is_read) {
        await pool.execute(
            'UPDATE messages SET is_read = true WHERE message_id = ?',
            [messageId]
        );
    }
    
    return true;
};

const getUnreadCount = async (userId) => {
    const [[{ unread_count }]] = await pool.execute(
        'SELECT COUNT(*) as unread_count FROM messages WHERE receiver_id = ? AND is_read = false',
        [userId]
    );
    return Number(unread_count);
};

module.exports = {
    createMessage,
    getConversation,
    getConversations,
    markAsRead,
    getUnreadCount
};
