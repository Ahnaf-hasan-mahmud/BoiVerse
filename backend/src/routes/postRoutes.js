const express = require('express');
const {
    createPost,
    getPosts,
    getPostById,
    deletePost
} = require('../controllers/postController');
const { authenticate } = require('../middleware/authMiddleware');
const postUploadMiddleware = require('../middleware/postUploadMiddleware');
const {
    validateCreatePost,
    validatePostId
} = require('../middleware/postValidation');

const router = express.Router();

// Public routes
router.get('/', getPosts);
router.get('/:id', validatePostId, getPostById);

// Protected routes
router.use(authenticate);

router.post('/', postUploadMiddleware, validateCreatePost, createPost);

router.delete('/:id', validatePostId, deletePost);

module.exports = router;
