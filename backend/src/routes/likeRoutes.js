const express = require('express');
const {
    likePost,
    unlikePost,
    getPostLikes
} = require('../controllers/likeController');
const { authenticate } = require('../middleware/authMiddleware');
const { validatePostId } = require('../middleware/likeValidation');

const router = express.Router();

// Public routes
router.get('/posts/:postId/likes', validatePostId, getPostLikes);

// Protected routes
router.use(authenticate);

router.post('/posts/:postId/like', validatePostId, likePost);
router.delete('/posts/:postId/like', validatePostId, unlikePost);

module.exports = router;
