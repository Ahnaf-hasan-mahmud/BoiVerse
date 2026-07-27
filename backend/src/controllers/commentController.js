const commentService = require('../services/commentService');

const createComment = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const postId = req.params.postId;
        const { content } = req.body;

        const commentId = await commentService.createComment(userId, postId, content);

        res.status(201).json({
            success: true,
            message: 'Comment created successfully.',
            data: { comment_id: commentId }
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const getComments = async (req, res, next) => {
    try {
        const postId = req.params.postId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const comments = await commentService.getCommentsByPostId(postId, page, limit);

        res.status(200).json({
            success: true,
            message: 'Comments retrieved successfully.',
            data: { comments }
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const updateComment = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const commentId = req.params.id;
        const { content } = req.body;

        await commentService.updateComment(commentId, userId, content);

        res.status(200).json({
            success: true,
            message: 'Comment updated successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Comment not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to update this comment.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const deleteComment = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const commentId = req.params.id;

        await commentService.deleteComment(commentId, userId);

        res.status(200).json({
            success: true,
            message: 'Comment deleted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Comment not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to delete this comment.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    createComment,
    getComments,
    updateComment,
    deleteComment
};
