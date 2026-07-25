const postService = require('../services/postService');

const createPost = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const { content } = req.body;
        
        let imageUrl = null;
        if (req.file) {
            imageUrl = req.file.filename;
        }

        const postId = await postService.createPost(userId, content, imageUrl);

        res.status(201).json({
            success: true,
            message: 'Post created successfully.',
            data: { post_id: postId }
        });
    } catch (error) {
        next(error);
    }
};

const getPosts = async (req, res, next) => {
    try {
        let page = parseInt(req.query.page, 10);
        let limit = parseInt(req.query.limit, 10);

        if (isNaN(page) || page < 1) page = 1;
        if (isNaN(limit) || limit < 1) limit = 10;
        if (limit > 50) limit = 50;

        const filters = {
            user: req.query.user || null,
            search: req.query.search || null,
            sort: req.query.sort || 'newest'
        };

        const data = await postService.getFeed(page, limit, filters);

        res.status(200).json({
            success: true,
            message: 'Posts retrieved successfully.',
            data
        });
    } catch (error) {
        next(error);
    }
};

const getPostById = async (req, res, next) => {
    try {
        const postId = req.params.id;
        const post = await postService.getPostById(postId);

        res.status(200).json({
            success: true,
            message: 'Post retrieved successfully.',
            data: { post }
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const updatePost = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const postId = req.params.id;
        const { content } = req.body;

        let imageUrl = null;
        if (req.file) {
            imageUrl = req.file.filename;
        }

        await postService.updatePost(postId, userId, content, imageUrl);

        res.status(200).json({
            success: true,
            message: 'Post updated successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to update this post.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Post must contain either content or an image.') {
            return res.status(400).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

const deletePost = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const postId = req.params.id;

        await postService.deletePost(postId, userId);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Post not found.') {
            return res.status(404).json({ success: false, message: error.message, error: null });
        }
        if (error.message === 'Unauthorized to delete this post.') {
            return res.status(403).json({ success: false, message: error.message, error: null });
        }
        next(error);
    }
};

module.exports = {
    createPost,
    getPosts,
    getPostById,
    updatePost,
    deletePost
};
