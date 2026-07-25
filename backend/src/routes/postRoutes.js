const express = require('express');
const {
    createPost,
    getPosts,
    getPostById,
    updatePost,
    deletePost
} = require('../controllers/postController');
const { authenticate } = require('../middleware/authMiddleware');
const postUploadMiddleware = require('../middleware/postUploadMiddleware');
const {
    validateCreatePost,
    validateUpdatePost,
    validatePostId
} = require('../middleware/postValidation');

const router = express.Router();

// Public routes
router.get('/', getPosts);
router.get('/:id', validatePostId, getPostById);

// Protected routes
router.use(authenticate);

router.post('/', postUploadMiddleware, validateCreatePost, createPost);
router.put('/:id', validatePostId, postUploadMiddleware, validateUpdatePost, updatePost);
router.delete('/:id', validatePostId, deletePost);

module.exports = router;
