const express = require('express');
const {
    createRequest,
    getSentRequests,
    getReceivedRequests,
    getRequestById,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    completeRequest
} = require('../controllers/exchangeController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateCreateRequest, validateRequestId } = require('../middleware/exchangeValidation');

const router = express.Router();

// All exchange routes require authentication
router.use(authenticate);

// Specific GET routes before parameterized
router.get('/sent', getSentRequests);
router.get('/received', getReceivedRequests);

router.post('/', validateCreateRequest, createRequest);
router.get('/:id', validateRequestId, getRequestById);

router.patch('/:id/accept', validateRequestId, acceptRequest);
router.patch('/:id/reject', validateRequestId, rejectRequest);
router.patch('/:id/cancel', validateRequestId, cancelRequest);
router.patch('/:id/complete', validateRequestId, completeRequest);

module.exports = router;
