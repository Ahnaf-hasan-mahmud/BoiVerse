const express = require('express');
const {
    getDashboardStats,
    getUsers,
    suspendUser,
    activateUser,
    getBooks,
    archiveBook,
    unarchiveBook,
    getPosts,
    deletePost
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate, adminMiddleware);

// Dashboard
router.get('/dashboard', getDashboardStats);

// User Management
router.get('/users', getUsers);
router.patch('/users/:id/suspend', suspendUser);
router.patch('/users/:id/activate', activateUser);

// Book Management
router.get('/books', getBooks);
router.patch('/books/:id/archive', archiveBook);
router.patch('/books/:id/unarchive', unarchiveBook);

// Post Management
router.get('/posts', getPosts);
router.delete('/posts/:id', deletePost);

module.exports = router;
