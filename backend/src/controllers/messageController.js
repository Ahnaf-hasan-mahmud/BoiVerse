const messageService = require('../services/messageService');

const createMessage = async (req, res, next) => {
    try {
        const senderId = req.user.user_id;
        const { request_id, message } = req.body;

        const messageData = await messageService.createMessage(senderId, request_id, message);

        res.status(201).json({
            success: true,
            message: 'Message sent successfully.',
            data: { message: messageData }
        });
    } catch (error) {
        if (error.message === 'Exchange request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to message in this exchange.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Messaging is not allowed for this exchange status.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getConversation = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const requestId = req.params.requestId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;

        const messages = await messageService.getConversation(userId, requestId, page, limit);

        res.status(200).json({
            success: true,
            message: 'Conversation retrieved successfully.',
            data: { messages }
        });
    } catch (error) {
        if (error.message === 'Exchange request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to view this conversation.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getConversations = async (req, res, next) => {
    try {
        const userId = req.user.user_id;

        const conversations = await messageService.getConversations(userId);

        res.status(200).json({
            success: true,
            message: 'Conversations retrieved successfully.',
            data: { conversations }
        });
    } catch (error) {
        next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const messageId = req.params.messageId;

        await messageService.markAsRead(userId, messageId);

        res.status(200).json({
            success: true,
            message: 'Message marked as read.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Message not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to mark this message as read.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const count = await messageService.getUnreadCount(userId);

        res.status(200).json({
            success: true,
            message: 'Unread message count retrieved successfully.',
            data: { unread_count: count }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createMessage,
    getConversation,
    getConversations,
    markAsRead,
    getUnreadCount
};
