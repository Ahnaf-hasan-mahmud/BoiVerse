const pool = require('../config/db');
const notificationService = require('./notificationService');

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
            'SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (existingLikes.length > 0) {
            throw new Error('You have already liked this post.');
        }

        // Insert like
        const [result] = await connection.execute(
            'INSERT INTO likes (post_id, user_id) VALUES (?, ?)',
            [postId, userId]
        );

        // Get updated count
        const [[{ like_count }]] = await connection.execute(
            'SELECT COUNT(*) AS like_count FROM likes WHERE post_id = ?',
            [postId]
        );

        await connection.commit();

        // Fetch the sender's name
        const [users] = await pool.execute('SELECT full_name FROM users WHERE user_id = ?', [userId]);
        const senderName = users[0]?.full_name || 'Someone';

        // Prevent users from being notified of their own likes
        if (postOwnerId !== userId) {
            await notificationService.createNotification(
                postOwnerId,
                'POST_LIKED',
                'New Like',
                `${senderName} liked your post.`,
                postId
            );
        }
        
        // Broadcast like count update
        const { broadcast } = require('../socket');
        broadcast('post_updated', { post_id: postId, like_count });
        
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

        // Broadcast like count update
        const { broadcast } = require('../socket');
        broadcast('post_updated', { post_id: postId, like_count });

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

const getPostLikes = async (postId, page = 1, limit = 10) => {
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
        `SELECT u.user_id, u.full_name, u.username, u.profile_picture 
         FROM likes l
         JOIN users u ON l.user_id = u.user_id
         WHERE l.post_id = ?
         LIMIT ? OFFSET ?`,
        [postId, String(limit), String(offset)]
    );

    const [[{ total_count }]] = await pool.execute(
        'SELECT COUNT(*) as total_count FROM likes WHERE post_id = ?',
        [postId]
    );

    return {
        like_count: total_count,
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
