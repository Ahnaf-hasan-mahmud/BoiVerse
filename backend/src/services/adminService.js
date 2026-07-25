const pool = require('../config/db');

const getDashboardStats = async () => {
    // Run multiple count queries in parallel for efficiency
    const queries = [
        pool.execute('SELECT COUNT(*) AS total FROM users'),
        pool.execute("SELECT COUNT(*) AS total FROM users WHERE status = 'ACTIVE'"),
        pool.execute("SELECT COUNT(*) AS total FROM users WHERE status = 'SUSPENDED'"),
        pool.execute('SELECT COUNT(*) AS total FROM books'),
        pool.execute("SELECT COUNT(*) AS total FROM books WHERE availability = 'AVAILABLE' AND is_archived = false"),
        pool.execute('SELECT COUNT(*) AS total FROM posts'),
        pool.execute('SELECT COUNT(*) AS total FROM comments'),
        pool.execute('SELECT COUNT(*) AS total FROM likes'),
        pool.execute('SELECT COUNT(*) AS total FROM exchange_requests'),
        pool.execute("SELECT COUNT(*) AS total FROM exchange_requests WHERE status = 'COMPLETED'")
    ];

    const results = await Promise.all(queries);

    return {
        total_users: results[0][0][0].total,
        active_users: results[1][0][0].total,
        suspended_users: results[2][0][0].total,
        total_books: results[3][0][0].total,
        available_books: results[4][0][0].total,
        total_posts: results[5][0][0].total,
        total_comments: results[6][0][0].total,
        total_likes: results[7][0][0].total,
        total_exchange_requests: results[8][0][0].total,
        completed_exchanges: results[9][0][0].total
    };
};

const getUsers = async (page = 1, limit = 10, search = '') => {
    const offset = (page - 1) * limit;

    let query = `
        SELECT user_id, full_name, username, email, location, profile_picture, bio, points, role, status, created_at
        FROM users
    `;
    let countQuery = `SELECT COUNT(*) AS total_count FROM users`;
    
    const params = [];
    const countParams = [];

    if (search) {
        const searchStr = `%${search}%`;
        const whereClause = ` WHERE username LIKE ? OR email LIKE ? OR full_name LIKE ?`;
        query += whereClause;
        countQuery += whereClause;
        params.push(searchStr, searchStr, searchStr);
        countParams.push(searchStr, searchStr, searchStr);
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(String(limit), String(offset));

    const [rows] = await pool.execute(query, params);
    const [[{ total_count }]] = await pool.execute(countQuery, countParams);

    return {
        users: rows,
        pagination: {
            total_items: total_count,
            current_page: page,
            total_pages: Math.ceil(total_count / limit),
            items_per_page: limit
        }
    };
};

const updateUserStatus = async (targetUserId, newStatus, currentAdminId) => {
    if (targetUserId === currentAdminId) {
        throw new Error('You cannot modify your own status.');
    }

    const [users] = await pool.execute(
        'SELECT user_id FROM users WHERE user_id = ?',
        [targetUserId]
    );

    if (users.length === 0) {
        throw new Error('User not found.');
    }

    await pool.execute(
        'UPDATE users SET status = ? WHERE user_id = ?',
        [newStatus, targetUserId]
    );
};

const getBooks = async (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const [rows] = await pool.execute(
        `SELECT book_id, owner_id, title, author, genre, description, book_condition, availability, image_url, is_archived, created_at 
         FROM books 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [String(limit), String(offset)]
    );

    const [[{ total_count }]] = await pool.execute('SELECT COUNT(*) AS total_count FROM books');

    return {
        books: rows,
        pagination: {
            total_items: total_count,
            current_page: page,
            total_pages: Math.ceil(total_count / limit),
            items_per_page: limit
        }
    };
};

const updateBookArchiveStatus = async (bookId, isArchived) => {
    const [books] = await pool.execute(
        'SELECT book_id FROM books WHERE book_id = ?',
        [bookId]
    );

    if (books.length === 0) {
        throw new Error('Book not found.');
    }

    await pool.execute(
        'UPDATE books SET is_archived = ? WHERE book_id = ?',
        [isArchived, bookId]
    );
};

const getPosts = async (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const [rows] = await pool.execute(
        `SELECT post_id, user_id, content, image_url, created_at, updated_at 
         FROM posts 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [String(limit), String(offset)]
    );

    const [[{ total_count }]] = await pool.execute('SELECT COUNT(*) AS total_count FROM posts');

    return {
        posts: rows,
        pagination: {
            total_items: total_count,
            current_page: page,
            total_pages: Math.ceil(total_count / limit),
            items_per_page: limit
        }
    };
};

const deletePost = async (postId) => {
    const [posts] = await pool.execute(
        'SELECT post_id FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    await pool.execute(
        'DELETE FROM posts WHERE post_id = ?',
        [postId]
    );
};

module.exports = {
    getDashboardStats,
    getUsers,
    updateUserStatus,
    getBooks,
    updateBookArchiveStatus,
    getPosts,
    deletePost
};
