const pool = require('../config/db');
const notificationService = require('./notificationService');

const createComment = async (userId, postId, content) => {
    // Verify post exists
    const [posts] = await pool.execute(
        'SELECT post_id, user_id AS post_owner_id FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const postOwnerId = posts[0].post_owner_id;

    const [result] = await pool.execute(
        `INSERT INTO comments (post_id, user_id, content, created_at) 
         VALUES (?, ?, ?, NOW())`,
        [postId, userId, content]
    );

    // Fetch the sender's name
    const [users] = await pool.execute('SELECT full_name FROM users WHERE user_id = ?', [userId]);
    const senderName = users[0]?.full_name || 'Someone';

    // Prevent users from being notified of their own comments
    if (postOwnerId !== userId) {
        await notificationService.createNotification(
            postOwnerId,
            'POST_COMMENT',
            'New Comment',
            `${senderName} commented on your post.`,
            postId
        );
    }

    // Broadcast updated comment count
    const [[{ comment_count }]] = await pool.execute(
        'SELECT COUNT(*) AS comment_count FROM comments WHERE post_id = ?',
        [postId]
    );
    const { broadcast } = require('../socket');
    broadcast('post_updated', { post_id: postId, comment_count });

    return result.insertId;
};

const getCommentsByPostId = async (postId, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    // Verify post exists
    const [posts] = await pool.execute(
        'SELECT post_id FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const [rows] = await pool.execute(
        `SELECT 
            c.comment_id, c.content, c.created_at,
            u.user_id, u.full_name, u.username, u.profile_picture
         FROM comments c
         JOIN users u ON c.user_id = u.user_id
         WHERE c.post_id = ?
         ORDER BY c.created_at ASC
         LIMIT ? OFFSET ?`,
        [postId, String(limit), String(offset)]
    );

    const formattedRows = rows.map(row => ({
        comment_id: row.comment_id,
        content: row.content,
        created_at: row.created_at,
        author: {
            user_id: row.user_id,
            full_name: row.full_name,
            username: row.username,
            profile_picture: row.profile_picture
        }
    }));

    return formattedRows;
};



const deleteComment = async (commentId, userId) => {
    const [comments] = await pool.execute(
        'SELECT user_id, post_id FROM comments WHERE comment_id = ?',
        [commentId]
    );

    if (comments.length === 0) {
        throw new Error('Comment not found.');
    }

    if (comments[0].user_id !== userId) {
        throw new Error('Unauthorized to delete this comment.');
    }

    await pool.execute(
        'DELETE FROM comments WHERE comment_id = ?',
        [commentId]
    );

    const postId = comments[0].post_id;
    const [[{ comment_count }]] = await pool.execute(
        'SELECT COUNT(*) AS comment_count FROM comments WHERE post_id = ?',
        [postId]
    );
    const { broadcast } = require('../socket');
    broadcast('post_updated', { post_id: postId, comment_count });
};

module.exports = {
    createComment,
    getCommentsByPostId,
    deleteComment
};
