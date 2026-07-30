const likeService = require('../services/likeService');

const likePost = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const postId = req.params.postId;

        const data = await likeService.likePost(userId, postId);

        res.status(201).json({
            success: true,
            message: 'Post liked successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'You have already liked this post.') {
            return res.status(409).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const unlikePost = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const postId = req.params.postId;

        const data = await likeService.unlikePost(userId, postId);

        res.status(200).json({
            success: true,
            message: 'Post unliked successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'Post not found.' || error.message === 'Like not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getPostLikes = async (req, res, next) => {
    try {
        const postId = req.params.postId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const data = await likeService.getPostLikes(postId, page, limit);

        res.status(200).json({
            success: true,
            message: 'Post likes retrieved successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    likePost,
    unlikePost,
    getPostLikes
};
