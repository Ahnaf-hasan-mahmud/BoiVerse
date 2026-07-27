const exchangeService = require('../services/exchangeService');

const createRequest = async (req, res, next) => {
    try {
        const requesterId = req.user.user_id;
        const { requested_book_id, offered_book_id } = req.body;

        const requestId = await exchangeService.createRequest(requesterId, requested_book_id, offered_book_id);

        res.status(201).json({
            success: true,
            message: 'Exchange request created successfully.',
            data: { request_id: requestId }
        });
    } catch (error) {
        if (['One or both books do not exist.', 'Request not found.'].includes(error.message)) {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (['One or both books are archived.', 'One or both books are not available.', 'Requester cannot exchange with themselves.', 'Requester must own the offered book.'].includes(error.message)) {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'An exchange request for these two books already exists.') {
            return res.status(409).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getSentRequests = async (req, res, next) => {
    try {
        const requesterId = req.user.user_id;
        const requests = await exchangeService.getSentRequests(requesterId);

        res.status(200).json({
            success: true,
            message: 'Sent requests retrieved successfully.',
            data: { requests }
        });
    } catch (error) {
        next(error);
    }
};

const getReceivedRequests = async (req, res, next) => {
    try {
        const ownerId = req.user.user_id;
        const requests = await exchangeService.getReceivedRequests(ownerId);

        res.status(200).json({
            success: true,
            message: 'Received requests retrieved successfully.',
            data: { requests }
        });
    } catch (error) {
        next(error);
    }
};

const getRequestById = async (req, res, next) => {
    try {
        const requestId = req.params.id;
        const userId = req.user.user_id;
        const data = await exchangeService.getRequestById(requestId, userId);

        res.status(200).json({
            success: true,
            message: 'Request retrieved successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'Request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to view this request.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const acceptRequest = async (req, res, next) => {
    try {
        const requestId = req.params.id;
        const ownerId = req.user.user_id;

        await exchangeService.acceptRequest(requestId, ownerId);

        res.status(200).json({
            success: true,
            message: 'Exchange request accepted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to accept this request.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (['Only pending requests can be accepted.', 'One or both books do not exist.', 'One or both books are no longer available.'].includes(error.message)) {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const rejectRequest = async (req, res, next) => {
    try {
        const requestId = req.params.id;
        const ownerId = req.user.user_id;

        await exchangeService.rejectRequest(requestId, ownerId);

        res.status(200).json({
            success: true,
            message: 'Exchange request rejected successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to reject this request.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Only pending requests can be rejected.') {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const cancelRequest = async (req, res, next) => {
    try {
        const requestId = req.params.id;
        const requesterId = req.user.user_id;

        await exchangeService.cancelRequest(requestId, requesterId);

        res.status(200).json({
            success: true,
            message: 'Exchange request cancelled successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to cancel this request.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Only pending requests can be cancelled.') {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const completeRequest = async (req, res, next) => {
    try {
        const requestId = req.params.id;
        const userId = req.user.user_id;

        await exchangeService.completeRequest(requestId, userId);

        res.status(200).json({
            success: true,
            message: 'Exchange request completed successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Request not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to complete this request.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (['Only accepted requests can be completed.', 'One or both books do not exist.', 'One or both books are not in PENDING state.'].includes(error.message)) {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    createRequest,
    getSentRequests,
    getReceivedRequests,
    getRequestById,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    completeRequest
};
