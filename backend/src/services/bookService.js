const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

const addBook = async (bookData) => {
    const { owner_id, title, author, genre, description, book_condition, image_url } = bookData;

    const [result] = await pool.execute(
        `INSERT INTO books 
        (owner_id, title, author, genre, description, book_condition, availability, image_url, is_archived, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, 'AVAILABLE', ?, false, NOW())`,
        [owner_id, title, author, genre, description || null, book_condition, image_url || null]
    );

    return result.insertId;
};

const getAllBooks = async (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const [books] = await pool.execute(
        `SELECT 
            b.book_id, b.title, b.author, b.genre, b.description, b.book_condition, b.availability, b.image_url, b.created_at,
            u.user_id AS owner_id, u.full_name AS owner_name, u.username AS owner_username, u.profile_picture AS owner_picture, u.location AS owner_location
        FROM books b
        JOIN users u ON b.owner_id = u.user_id
        WHERE b.availability = 'AVAILABLE' AND b.is_archived = false
        ORDER BY b.created_at DESC
        LIMIT ? OFFSET ?`,
        [limit, offset] 
    );
    
    return books;
};

const getBookById = async (bookId) => {
    const [books] = await pool.execute(
        `SELECT 
            b.book_id, b.title, b.author, b.genre, b.description, b.book_condition, b.availability, b.image_url, b.created_at, b.owner_id,
            u.full_name AS owner_name, u.username AS owner_username, u.profile_picture AS owner_picture, u.location AS owner_location
        FROM books b
        JOIN users u ON b.owner_id = u.user_id
        WHERE b.book_id = ? AND b.is_archived = false`,
        [bookId]
    );

    if (books.length === 0) {
        throw new Error('Book not found.');
    }

    return books[0];
};

const getMyBooks = async (ownerId) => {
    const [books] = await pool.execute(
        `SELECT book_id, owner_id, title, author, genre, description, book_condition, availability, image_url, created_at 
         FROM books 
         WHERE owner_id = ? AND is_archived = false
         ORDER BY created_at DESC`,
        [ownerId]
    );
    return books;
};

const updateBook = async (bookId, ownerId, updateData, newImageUrl) => {
    // Check ownership
    const [books] = await pool.execute(
        'SELECT owner_id, image_url FROM books WHERE book_id = ? AND is_archived = false',
        [bookId]
    );

    if (books.length === 0) {
        throw new Error('Book not found.');
    }

    const book = books[0];
    if (book.owner_id !== ownerId) {
        throw new Error('Unauthorized to edit this book.');
    }

    // Build dynamic query
    let query = 'UPDATE books SET ';
    const params = [];
    const fields = ['title', 'author', 'genre', 'description', 'book_condition', 'availability'];

    let hasUpdates = false;
    fields.forEach(field => {
        if (updateData[field] !== undefined) {
            query += `${field} = ?, `;
            params.push(updateData[field]);
            hasUpdates = true;
        }
    });

    if (newImageUrl) {
        query += 'image_url = ?, ';
        params.push(newImageUrl);
        hasUpdates = true;
        
        // Delete old image asynchronously
        if (book.image_url) {
            const oldImagePath = path.join(__dirname, '../../uploads/books', book.image_url);
            fs.promises.unlink(oldImagePath).catch(err => {
                if (err.code !== 'ENOENT') {
                    console.error('Failed to delete old image:', err);
                }
            });
        }
    }

    if (!hasUpdates) {
        return; // Nothing to update
    }

    query = query.slice(0, -2); // Remove last comma and space
    query += ' WHERE book_id = ?';
    params.push(bookId);

    await pool.execute(query, params);
};

const deleteBook = async (bookId, ownerId) => {
    // Check ownership
    const [books] = await pool.execute(
        'SELECT owner_id FROM books WHERE book_id = ? AND is_archived = false',
        [bookId]
    );

    if (books.length === 0) {
        throw new Error('Book not found.');
    }

    if (books[0].owner_id !== ownerId) {
        throw new Error('Unauthorized to delete this book.');
    }

    // Soft delete
    await pool.execute(
        'UPDATE books SET is_archived = true WHERE book_id = ?',
        [bookId]
    );
};

const searchBooks = async (queryParam) => {
    const searchString = `%${queryParam}%`;
    const [books] = await pool.execute(
        `SELECT 
            b.book_id, b.title, b.author, b.genre, b.description, b.book_condition, b.availability, b.image_url, b.created_at,
            u.user_id AS owner_id, u.full_name AS owner_name, u.username AS owner_username, u.profile_picture AS owner_picture, u.location AS owner_location
        FROM books b
        JOIN users u ON b.owner_id = u.user_id
        WHERE (b.title LIKE ? OR b.author LIKE ? OR b.genre LIKE ? OR u.full_name LIKE ? OR u.username LIKE ?)
        AND b.availability = 'AVAILABLE' AND b.is_archived = false
        ORDER BY b.created_at DESC`,
        [searchString, searchString, searchString, searchString, searchString]
    );
    return books;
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
