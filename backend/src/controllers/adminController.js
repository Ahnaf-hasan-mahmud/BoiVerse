const adminService = require('../services/adminService');

const getDashboardStats = async (req, res, next) => {
    try {
        const stats = await adminService.getDashboardStats();

        res.status(200).json({
            success: true,
            message: 'Dashboard statistics retrieved successfully.',
            data: stats
        });
    } catch (error) {
        next(error);
    }
};

const getUsers = async (req, res, next) => {
    try {
        let page = parseInt(req.query.page, 10);
        let limit = parseInt(req.query.limit, 10);
        const search = req.query.search || '';

        if (isNaN(page) || page < 1) page = 1;
        if (isNaN(limit) || limit < 1) limit = 10;
        if (limit > 100) limit = 100;

        const data = await adminService.getUsers(page, limit, search);

        res.status(200).json({
            success: true,
            message: 'Users retrieved successfully.',
            data
        });
    } catch (error) {
        next(error);
    }
};

const suspendUser = async (req, res, next) => {
    try {
        const targetUserId = parseInt(req.params.id, 10);
        const currentAdminId = req.user.user_id;

        await adminService.updateUserStatus(targetUserId, 'SUSPENDED', currentAdminId);

        res.status(200).json({
            success: true,
            message: 'User suspended successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'You cannot modify your own status.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'User not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const activateUser = async (req, res, next) => {
    try {
        const targetUserId = parseInt(req.params.id, 10);
        const currentAdminId = req.user.user_id;

        await adminService.updateUserStatus(targetUserId, 'ACTIVE', currentAdminId);

        res.status(200).json({
            success: true,
            message: 'User activated successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'You cannot modify your own status.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'User not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getBooks = async (req, res, next) => {
    try {
        let page = parseInt(req.query.page, 10);
        let limit = parseInt(req.query.limit, 10);

        if (isNaN(page) || page < 1) page = 1;
        if (isNaN(limit) || limit < 1) limit = 10;
        if (limit > 100) limit = 100;

        const data = await adminService.getBooks(page, limit);

        res.status(200).json({
            success: true,
            message: 'Books retrieved successfully.',
            data
        });
    } catch (error) {
        next(error);
    }
};

const archiveBook = async (req, res, next) => {
    try {
        const bookId = parseInt(req.params.id, 10);

        await adminService.updateBookArchiveStatus(bookId, true);

        res.status(200).json({
            success: true,
            message: 'Book archived successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Book not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const unarchiveBook = async (req, res, next) => {
    try {
        const bookId = parseInt(req.params.id, 10);

        await adminService.updateBookArchiveStatus(bookId, false);

        res.status(200).json({
            success: true,
            message: 'Book unarchived successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Book not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getPosts = async (req, res, next) => {
    try {
        let page = parseInt(req.query.page, 10);
        let limit = parseInt(req.query.limit, 10);

        if (isNaN(page) || page < 1) page = 1;
        if (isNaN(limit) || limit < 1) limit = 10;
        if (limit > 100) limit = 100;

        const data = await adminService.getPosts(page, limit);

        res.status(200).json({
            success: true,
            message: 'Posts retrieved successfully.',
            data
        });
    } catch (error) {
        next(error);
    }
};

const deletePost = async (req, res, next) => {
    try {
        const postId = parseInt(req.params.id, 10);

        await adminService.deletePost(postId);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    getDashboardStats,
    getUsers,
    suspendUser,
    activateUser,
    getBooks,
    archiveBook,
    unarchiveBook,
    getPosts,
    deletePost
};
