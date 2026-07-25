const pool = require('../config/db');

const likePost = async (userId, postId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Verify post exists and get owner
        const [posts] = await connection.execute(
            'SELECT user_id FROM posts WHERE post_id = ? FOR UPDATE',
            [postId]
        );

        if (posts.length === 0) {
            throw new Error('Post not found.');
        }

        const postOwnerId = posts[0].user_id;

        // Check if already liked
        const [existingLikes] = await connection.execute(
            'SELECT like_id FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (existingLikes.length > 0) {
            throw new Error('You have already liked this post.');
        }

        // Insert like
        const [result] = await connection.execute(
            'INSERT INTO likes (post_id, user_id, created_at) VALUES (?, ?, NOW())',
            [postId, userId]
        );

        // Get updated count
        const [[{ like_count }]] = await connection.execute(
            'SELECT COUNT(*) AS like_count FROM likes WHERE post_id = ?',
            [postId]
        );

        await connection.commit();

        // TODO: if (postOwnerId !== userId) { createNotification(...) }
        
        return {
            like_id: result.insertId,
            like_count
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const unlikePost = async (userId, postId) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Verify post exists
        const [posts] = await connection.execute(
            'SELECT user_id FROM posts WHERE post_id = ? FOR UPDATE',
            [postId]
        );

        if (posts.length === 0) {
            throw new Error('Post not found.');
        }

        // Delete like
        const [result] = await connection.execute(
            'DELETE FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (result.affectedRows === 0) {
            throw new Error('Like not found.');
        }

        // Get updated count
        const [[{ like_count }]] = await connection.execute(
            'SELECT COUNT(*) AS like_count FROM likes WHERE post_id = ?',
            [postId]
        );

        await connection.commit();

        return {
            like_count
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

const getPostLikes = async (postId) => {
    // Verify post exists
    const [posts] = await pool.execute(
        'SELECT post_id FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const [rows] = await pool.execute(
        `SELECT l.created_at, u.user_id, u.full_name, u.username, u.profile_picture 
         FROM likes l
         JOIN users u ON l.user_id = u.user_id
         WHERE l.post_id = ?
         ORDER BY l.created_at DESC`,
        [postId]
    );

    return {
        like_count: rows.length,
        users: rows.map(row => ({
            user_id: row.user_id,
            full_name: row.full_name,
            username: row.username,
            profile_picture: row.profile_picture
        }))
    };
};

module.exports = {
    likePost,
    unlikePost,
    getPostLikes
};
