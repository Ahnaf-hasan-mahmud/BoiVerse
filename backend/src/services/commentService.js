const pool = require('../config/db');

const createComment = async (userId, postId, content) => {
    // Verify post exists
    const [posts] = await pool.execute(
        'SELECT post_id FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const [result] = await pool.execute(
        `INSERT INTO comments (post_id, user_id, content, created_at, updated_at) 
         VALUES (?, ?, ?, NOW(), NOW())`,
        [postId, userId, content]
    );

    return result.insertId;
};

const getCommentsByPostId = async (postId) => {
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
            c.comment_id, c.content, c.created_at, c.updated_at,
            u.user_id, u.full_name, u.username, u.profile_picture
         FROM comments c
         JOIN users u ON c.user_id = u.user_id
         WHERE c.post_id = ?
         ORDER BY c.created_at ASC`,
        [postId]
    );

    const formattedRows = rows.map(row => ({
        comment_id: row.comment_id,
        content: row.content,
        created_at: row.created_at,
        updated_at: row.updated_at,
        author: {
            user_id: row.user_id,
            full_name: row.full_name,
            username: row.username,
            profile_picture: row.profile_picture
        }
    }));

    return formattedRows;
};

const updateComment = async (commentId, userId, content) => {
    const [comments] = await pool.execute(
        'SELECT user_id FROM comments WHERE comment_id = ?',
        [commentId]
    );

    if (comments.length === 0) {
        throw new Error('Comment not found.');
    }

    if (comments[0].user_id !== userId) {
        throw new Error('Unauthorized to update this comment.');
    }

    await pool.execute(
        'UPDATE comments SET content = ?, updated_at = NOW() WHERE comment_id = ?',
        [content, commentId]
    );
};

const deleteComment = async (commentId, userId) => {
    const [comments] = await pool.execute(
        'SELECT user_id FROM comments WHERE comment_id = ?',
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
};

module.exports = {
    createComment,
    getCommentsByPostId,
    updateComment,
    deleteComment
};
