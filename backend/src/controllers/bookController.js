const bookService = require('../services/bookService');

const addBook = async (req, res, next) => {
    try {
        const owner_id = req.user.user_id; // From authMiddleware
        const { title, author, genre, description, book_condition } = req.body;
        
        let image_url = null;
        if (req.file) {
            image_url = req.file.filename;
        }

        const bookId = await bookService.addBook({
            owner_id,
            title,
            author,
            genre,
            description,
            book_condition,
            image_url
        });

        res.status(201).json({
            success: true,
            message: 'Book added successfully.',
            data: { book_id: bookId }
        });
    } catch (error) {
        next(error);
    }
};

const getAllBooks = async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const limitNum = parseInt(limit, 10) || 10;
        const pageNum = parseInt(page, 10) || 1;

        const books = await bookService.getAllBooks(pageNum, limitNum);

        res.status(200).json({
            success: true,
            message: 'Books retrieved successfully.',
            data: { books, page: pageNum, limit: limitNum }
        });
    } catch (error) {
        next(error);
    }
};

const searchBooks = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query parameter is required.',
                error: null
            });
        }

        const books = await bookService.searchBooks(q);

        res.status(200).json({
            success: true,
            message: 'Search results retrieved successfully.',
            data: { books }
        });
    } catch (error) {
        next(error);
    }
};

const getMyBooks = async (req, res, next) => {
    try {
        const ownerId = req.user.user_id;
        const books = await bookService.getMyBooks(ownerId);

        res.status(200).json({
            success: true,
            message: 'My books retrieved successfully.',
            data: { books }
        });
    } catch (error) {
        next(error);
    }
};

const getBookById = async (req, res, next) => {
    try {
        const bookId = req.params.id;
        const book = await bookService.getBookById(bookId);

        res.status(200).json({
            success: true,
            message: 'Book retrieved successfully.',
            data: { book }
        });
    } catch (error) {
        if (error.message === 'Book not found.') {
            return res.status(404).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

const updateBook = async (req, res, next) => {
    try {
        const bookId = req.params.id;
        const ownerId = req.user.user_id;
        const updateData = req.body;

        let newImageUrl = null;
        if (req.file) {
            newImageUrl = req.file.filename;
        }

        await bookService.updateBook(bookId, ownerId, updateData, newImageUrl);

        res.status(200).json({
            success: true,
            message: 'Book updated successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Book not found.') {
            return res.status(404).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        if (error.message === 'Unauthorized to edit this book.') {
            return res.status(403).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

const deleteBook = async (req, res, next) => {
    try {
        const bookId = req.params.id;
        const ownerId = req.user.user_id;

        await bookService.deleteBook(bookId, ownerId);

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully.',
            data: null
        });
    } catch (error) {
        if (error.message === 'Book not found.') {
            return res.status(404).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        if (error.message === 'Unauthorized to delete this book.') {
            return res.status(403).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

module.exports = {
    addBook,
    getAllBooks,
    getBookById,
    getMyBooks,
    updateBook,
    deleteBook,
    searchBooks
};
