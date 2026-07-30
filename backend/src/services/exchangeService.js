const pool = require('../config/db');
const notificationService = require('./notificationService');

const createRequest = async (requesterId, requestedBookId, offeredBookId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Lock both books
        const [books] = await connection.execute(
            `SELECT book_id, owner_id, availability, is_archived 
             FROM books 
             WHERE book_id IN (?, ?) FOR UPDATE`,
            [requestedBookId, offeredBookId]
        );

        if (books.length !== 2) {
            throw new Error('One or both books do not exist.');
        }

        let requestedBook, offeredBook;
        for (const book of books) {
            if (book.book_id === parseInt(requestedBookId, 10)) requestedBook = book;
            if (book.book_id === parseInt(offeredBookId, 10)) offeredBook = book;
        }

        if (requestedBook.is_archived || offeredBook.is_archived) {
            throw new Error('One or both books are archived.');
        }

        if (requestedBook.availability !== 'AVAILABLE' || offeredBook.availability !== 'AVAILABLE') {
            throw new Error('One or both books are not available.');
        }

        if (requestedBook.owner_id === requesterId) {
            throw new Error('Requester cannot exchange with themselves.');
        }

        if (offeredBook.owner_id !== requesterId) {
            throw new Error('Requester must own the offered book.');
        }

        // Prevent duplicate requests between these two books regardless of status
        const [existingRequests] = await connection.execute(
            `SELECT request_id FROM exchange_requests 
             WHERE (
                 (requested_book_id = ? AND offered_book_id = ?) 
                 OR 
                 (requested_book_id = ? AND offered_book_id = ?)
             )`,
            [requestedBookId, offeredBookId, offeredBookId, requestedBookId]
        );

        if (existingRequests.length > 0) {
            throw new Error('An exchange request for these two books already exists.');
        }

        const [result] = await connection.execute(
            `INSERT INTO exchange_requests 
             (requester_id, owner_id, requested_book_id, offered_book_id, status, created_at) 
             VALUES (?, ?, ?, ?, 'PENDING', NOW())`,
            [requesterId, requestedBook.owner_id, requestedBookId, offeredBookId]
        );

        // Fetch the sender's name
        const [users] = await connection.execute('SELECT full_name FROM users WHERE user_id = ?', [requesterId]);
        const senderName = users[0]?.full_name || 'Someone';

        // Notify the owner
        await notificationService.createNotification(
            requestedBook.owner_id,
            'EXCHANGE_REQUEST',
            'New Exchange Request',
            `${senderName} wants to exchange a book with you.`,
            result.insertId
        );

        await connection.commit();
        return result.insertId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getSentRequests = async (requesterId) => {
    const [rows] = await pool.execute(
        `SELECT 
            r.request_id, r.requester_id, r.owner_id, r.requested_book_id, r.offered_book_id, r.status, r.created_at, r.completed_at,
            req_u.full_name AS requester_name, req_u.username AS requester_username, req_u.profile_picture AS requester_picture,
            own_u.full_name AS owner_name, own_u.username AS owner_username, own_u.profile_picture AS owner_picture,
            req_b.title AS requested_book_title, req_b.author AS requested_book_author, req_b.genre AS requested_book_genre, req_b.image_url AS requested_book_image, req_b.availability AS requested_book_availability,
            off_b.title AS offered_book_title, off_b.author AS offered_book_author, off_b.genre AS offered_book_genre, off_b.image_url AS offered_book_image, off_b.availability AS offered_book_availability
         FROM exchange_requests r
         JOIN users req_u ON r.requester_id = req_u.user_id
         JOIN users own_u ON r.owner_id = own_u.user_id
         JOIN books req_b ON r.requested_book_id = req_b.book_id
         JOIN books off_b ON r.offered_book_id = off_b.book_id
         WHERE r.requester_id = ? 
         ORDER BY r.created_at DESC`,
        [requesterId]
    );
    return rows.map(formatDetailedRequest);
};

const getReceivedRequests = async (ownerId) => {
    const [rows] = await pool.execute(
        `SELECT 
            r.request_id, r.requester_id, r.owner_id, r.requested_book_id, r.offered_book_id, r.status, r.created_at, r.completed_at,
            req_u.full_name AS requester_name, req_u.username AS requester_username, req_u.profile_picture AS requester_picture,
            own_u.full_name AS owner_name, own_u.username AS owner_username, own_u.profile_picture AS owner_picture,
            req_b.title AS requested_book_title, req_b.author AS requested_book_author, req_b.genre AS requested_book_genre, req_b.image_url AS requested_book_image, req_b.availability AS requested_book_availability,
            off_b.title AS offered_book_title, off_b.author AS offered_book_author, off_b.genre AS offered_book_genre, off_b.image_url AS offered_book_image, off_b.availability AS offered_book_availability
         FROM exchange_requests r
         JOIN users req_u ON r.requester_id = req_u.user_id
         JOIN users own_u ON r.owner_id = own_u.user_id
         JOIN books req_b ON r.requested_book_id = req_b.book_id
         JOIN books off_b ON r.offered_book_id = off_b.book_id
         WHERE r.owner_id = ? 
         ORDER BY r.created_at DESC`,
        [ownerId]
    );
    return rows.map(formatDetailedRequest);
};

const formatDetailedRequest = (row) => ({
    request: {
        request_id: row.request_id,
        requester_id: row.requester_id,
        owner_id: row.owner_id,
        requested_book_id: row.requested_book_id,
        offered_book_id: row.offered_book_id,
        status: row.status,
        created_at: row.created_at,
        completed_at: row.completed_at
    },
    requester: {
        user_id: row.requester_id,
        full_name: row.requester_name,
        username: row.requester_username,
        profile_picture: row.requester_picture
    },
    owner: {
        user_id: row.owner_id,
        full_name: row.owner_name,
        username: row.owner_username,
        profile_picture: row.owner_picture
    },
    requested_book: {
        book_id: row.requested_book_id,
        title: row.requested_book_title,
        author: row.requested_book_author,
        genre: row.requested_book_genre,
        image_url: row.requested_book_image,
        availability: row.requested_book_availability
    },
    offered_book: {
        book_id: row.offered_book_id,
        title: row.offered_book_title,
        author: row.offered_book_author,
        genre: row.offered_book_genre,
        image_url: row.offered_book_image,
        availability: row.offered_book_availability
    }
});

const getRequestById = async (requestId, userId) => {
    const [rows] = await pool.execute(
        `SELECT 
            r.request_id, r.requester_id, r.owner_id, r.requested_book_id, r.offered_book_id, r.status, r.created_at, r.completed_at,
            req_u.full_name AS requester_name, req_u.username AS requester_username, req_u.profile_picture AS requester_picture,
            own_u.full_name AS owner_name, own_u.username AS owner_username, own_u.profile_picture AS owner_picture,
            req_b.title AS requested_book_title, req_b.author AS requested_book_author, req_b.genre AS requested_book_genre, req_b.image_url AS requested_book_image, req_b.availability AS requested_book_availability,
            off_b.title AS offered_book_title, off_b.author AS offered_book_author, off_b.genre AS offered_book_genre, off_b.image_url AS offered_book_image, off_b.availability AS offered_book_availability
         FROM exchange_requests r
         JOIN users req_u ON r.requester_id = req_u.user_id
         JOIN users own_u ON r.owner_id = own_u.user_id
         JOIN books req_b ON r.requested_book_id = req_b.book_id
         JOIN books off_b ON r.offered_book_id = off_b.book_id
         WHERE r.request_id = ?`,
        [requestId]
    );

    if (rows.length === 0) {
        throw new Error('Request not found.');
    }

    const row = rows[0];

    if (row.requester_id !== userId && row.owner_id !== userId) {
        throw new Error('Unauthorized to view this request.');
    }

    return formatDetailedRequest(row);
};

const acceptRequest = async (requestId, ownerId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Lock request for update
        const [requests] = await connection.execute(
            'SELECT request_id, requester_id, owner_id, requested_book_id, offered_book_id, status FROM exchange_requests WHERE request_id = ? FOR UPDATE',
            [requestId]
        );

        if (requests.length === 0) {
            throw new Error('Request not found.');
        }

        const request = requests[0];

        if (request.owner_id !== ownerId) {
            throw new Error('Unauthorized to accept this request.');
        }

        if (request.status !== 'PENDING') {
            throw new Error('Only pending requests can be accepted.');
        }

        // Lock both books
        const [books] = await connection.execute(
            'SELECT book_id, availability FROM books WHERE book_id IN (?, ?) FOR UPDATE',
            [request.requested_book_id, request.offered_book_id]
        );

        if (books.length !== 2) {
            throw new Error('One or both books do not exist.');
        }

        for (const book of books) {
            if (book.availability !== 'AVAILABLE') {
                throw new Error('One or both books are no longer available.');
            }
        }

        // Update request status
        await connection.execute(
            'UPDATE exchange_requests SET status = ? WHERE request_id = ?',
            ['ACCEPTED', requestId]
        );

        // Update books availability
        await connection.execute(
            'UPDATE books SET availability = ? WHERE book_id IN (?, ?)',
            ['PENDING', request.requested_book_id, request.offered_book_id]
        );

        // Reject all other pending requests involving either book
        await connection.execute(
            `UPDATE exchange_requests 
             SET status = 'REJECTED' 
             WHERE status = 'PENDING' AND request_id != ? 
             AND (requested_book_id IN (?, ?) OR offered_book_id IN (?, ?))`,
            [requestId, request.requested_book_id, request.offered_book_id, request.requested_book_id, request.offered_book_id]
        );

        // Fetch the sender's name
        const [users] = await connection.execute('SELECT full_name FROM users WHERE user_id = ?', [ownerId]);
        const senderName = users[0]?.full_name || 'Someone';

        // Notify the requester
        await notificationService.createNotification(
            request.requester_id,
            'EXCHANGE_ACCEPTED',
            'Request Accepted',
            `${senderName} accepted your exchange request!`,
            requestId
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const rejectRequest = async (requestId, ownerId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [requests] = await connection.execute(
            'SELECT owner_id, status FROM exchange_requests WHERE request_id = ? FOR UPDATE',
            [requestId]
        );

        if (requests.length === 0) {
            throw new Error('Request not found.');
        }

        if (requests[0].owner_id !== ownerId) {
            throw new Error('Unauthorized to reject this request.');
        }

        if (requests[0].status !== 'PENDING') {
            throw new Error('Only pending requests can be rejected.');
        }

        await connection.execute(
            'UPDATE exchange_requests SET status = ? WHERE request_id = ?',
            ['REJECTED', requestId]
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const cancelRequest = async (requestId, requesterId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [requests] = await connection.execute(
            'SELECT requester_id, status FROM exchange_requests WHERE request_id = ? FOR UPDATE',
            [requestId]
        );

        if (requests.length === 0) {
            throw new Error('Request not found.');
        }

        if (requests[0].requester_id !== requesterId) {
            throw new Error('Unauthorized to cancel this request.');
        }

        if (requests[0].status !== 'PENDING') {
            throw new Error('Only pending requests can be cancelled.');
        }

        await connection.execute(
            'UPDATE exchange_requests SET status = ? WHERE request_id = ?',
            ['CANCELLED', requestId]
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const completeRequest = async (requestId, userId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Lock request
        const [requests] = await connection.execute(
            'SELECT request_id, requester_id, owner_id, requested_book_id, offered_book_id, status FROM exchange_requests WHERE request_id = ? FOR UPDATE',
            [requestId]
        );

        if (requests.length === 0) {
            throw new Error('Request not found.');
        }

        const request = requests[0];

        if (request.owner_id !== userId) {
            throw new Error('Unauthorized to complete this request. Only the receiver can complete it.');
        }

        if (request.status !== 'ACCEPTED') {
            throw new Error('Only accepted requests can be completed.');
        }

        // Lock both books
        const [books] = await connection.execute(
            'SELECT book_id, availability FROM books WHERE book_id IN (?, ?) FOR UPDATE',
            [request.requested_book_id, request.offered_book_id]
        );

        if (books.length !== 2) {
            throw new Error('One or both books do not exist.');
        }

        for (const book of books) {
            if (book.availability !== 'PENDING') {
                throw new Error('One or both books are not in PENDING state.');
            }
        }

        // Update request
        await connection.execute(
            'UPDATE exchange_requests SET status = ?, completed_at = NOW() WHERE request_id = ?',
            ['COMPLETED', requestId]
        );

        // Swap ownership and make books available again
        await connection.execute(
            'UPDATE books SET owner_id = ?, availability = ? WHERE book_id = ?',
            [request.requester_id, 'AVAILABLE', request.requested_book_id]
        );
        
        await connection.execute(
            'UPDATE books SET owner_id = ?, availability = ? WHERE book_id = ?',
            [request.owner_id, 'AVAILABLE', request.offered_book_id]
        );

        // Fetch user names for notifications
        const [requesterRow] = await connection.execute('SELECT full_name FROM users WHERE user_id = ?', [request.requester_id]);
        const [ownerRow] = await connection.execute('SELECT full_name FROM users WHERE user_id = ?', [request.owner_id]);
        const requesterName = requesterRow[0]?.full_name || 'Someone';
        const ownerName = ownerRow[0]?.full_name || 'Someone';

        // Notify both parties that the exchange is complete and books have swapped
        const notificationService = require('./notificationService'); // Ensure required
        
        await notificationService.createNotification(
            request.owner_id,
            'EXCHANGE_COMPLETED',
            'Exchange Completed!',
            `The exchange with ${requesterName} is complete. The new book has been added to your library!`,
            requestId
        );

        await notificationService.createNotification(
            request.requester_id,
            'EXCHANGE_COMPLETED',
            'Exchange Completed!',
            `The exchange with ${ownerName} is complete. The new book has been added to your library!`,
            requestId
        );

        // Award 10 points to both users for successful exchange
        await connection.execute(
            'UPDATE users SET points = points + 10 WHERE user_id IN (?, ?)',
            [request.requester_id, request.owner_id]
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    createRequest,
    getSentRequests,
    getReceivedRequests,
    getRequestById,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    completeRequest
};
