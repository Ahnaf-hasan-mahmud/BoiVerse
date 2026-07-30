const express = require('express');
const {
    createMessage,
    getConversation,
    getConversations,
    markAsRead,
    getUnreadCount
} = require('../controllers/messageController');
const { authenticate } = require('../middleware/authMiddleware');
const {
    validateCreateMessage,
    validateRequestId,
    validateMessageId
} = require('../middleware/messageValidation');

const router = express.Router();

// All message routes require authentication
router.use(authenticate);

// Specific routes before parameterized
router.get('/conversations', getConversations);
router.get('/unread-count', getUnreadCount);

router.post('/', validateCreateMessage, createMessage);
router.get('/:requestId', validateRequestId, getConversation);
router.patch('/:messageId/read', validateMessageId, markAsRead);

module.exports = router;
