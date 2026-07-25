const express = require('express');
const { 
    addBook, 
    getAllBooks, 
    getBookById, 
    getMyBooks, 
    updateBook, 
    deleteBook, 
    searchBooks 
} = require('../controllers/bookController');
const { authenticate } = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const { validateAddBook, validateUpdateBook } = require('../middleware/bookValidation');

const router = express.Router();

// Public routes
router.get('/', getAllBooks);
router.get('/search', searchBooks); 

// Protected routes (Specific routes must come before parameterized routes)
router.get('/my-books', authenticate, getMyBooks);
router.post('/', authenticate, uploadMiddleware, validateAddBook, addBook);
router.put('/:id', authenticate, uploadMiddleware, validateUpdateBook, updateBook);
router.delete('/:id', authenticate, deleteBook);

// Public route with parameter (Must be at the end of GET routes)
router.get('/:id', getBookById);

module.exports = router;
