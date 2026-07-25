const express = require('express');
const {
    createComment,
    getComments,
    updateComment,
    deleteComment
} = require('../controllers/commentController');
const { authenticate } = require('../middleware/authMiddleware');
const {
    validateCreateComment,
    validateUpdateComment,
    validatePostId,
    validateCommentId
} = require('../middleware/commentValidation');

const router = express.Router();

// Public routes
router.get('/posts/:postId/comments', validatePostId, getComments);

// Protected routes
router.use(authenticate);

router.post('/posts/:postId/comments', validateCreateComment, createComment);
router.put('/comments/:id', validateUpdateComment, updateComment);
router.delete('/comments/:id', validateCommentId, deleteComment);

module.exports = router;
