const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

const createPost = async (userId, content, imageUrl) => {
    const [result] = await pool.execute(
        `INSERT INTO posts (user_id, content, image_url, created_at, updated_at) 
         VALUES (?, ?, ?, NOW(), NOW())`,
        [userId, content || null, imageUrl || null]
    );

    // Award 5 points for creating a post
    await pool.execute(
        'UPDATE users SET points = points + 5 WHERE user_id = ?',
        [userId]
    );

    return result.insertId;
};

const getFeed = async (page = 1, limit = 10, filters = {}) => {
    const offset = (page - 1) * limit;

    let query = `
        SELECT 
            p.post_id, p.content, p.image_url, p.created_at, p.updated_at,
            u.user_id, u.full_name, u.username, u.profile_picture,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.post_id) AS comment_count,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.post_id) AS like_count
        FROM posts p
        JOIN users u ON p.user_id = u.user_id
    `;
    
    const params = [];
    let whereAdded = false;

    if (filters.user) {
        query += whereAdded ? ` AND p.user_id = ?` : ` WHERE p.user_id = ?`;
        params.push(filters.user);
        whereAdded = true;
    }

    if (filters.search) {
        query += whereAdded ? ` AND p.content LIKE ?` : ` WHERE p.content LIKE ?`;
        params.push(`%${filters.search}%`);
        whereAdded = true;
    }
    
    // Sort logic
    if (filters.sort === 'oldest') {
        query += ` ORDER BY p.created_at ASC`;
    } else {
        query += ` ORDER BY p.created_at DESC`;
    }

    query += ` LIMIT ? OFFSET ?`;
    params.push(String(limit), String(offset));

    const [rows] = await pool.execute(query, params);

    // Count query
    let countQuery = `SELECT COUNT(*) as total_count FROM posts p`;
    const countParams = [];
    if (filters.user) {
        countQuery += ` WHERE p.user_id = ?`;
        countParams.push(filters.user);
        if (filters.search) {
            countQuery += ` AND p.content LIKE ?`;
            countParams.push(`%${filters.search}%`);
        }
    } else if (filters.search) {
        countQuery += ` WHERE p.content LIKE ?`;
        countParams.push(`%${filters.search}%`);
    }

    const [[{ total_count }]] = await pool.execute(countQuery, countParams);

    // Format output to nest author details
    const formattedRows = rows.map(row => ({
        post_id: row.post_id,
        content: row.content,
        image_url: row.image_url,
        created_at: row.created_at,
        updated_at: row.updated_at,
        comment_count: row.comment_count,
        like_count: row.like_count,
        author: {
            user_id: row.user_id,
            full_name: row.full_name,
            username: row.username,
            profile_picture: row.profile_picture
        }
    }));

    return {
        posts: formattedRows,
        pagination: {
            total_items: total_count,
            current_page: page,
            total_pages: Math.ceil(total_count / limit),
            items_per_page: limit
        }
    };
};

const getPostById = async (postId) => {
    const [rows] = await pool.execute(
        `SELECT 
            p.post_id, p.content, p.image_url, p.created_at, p.updated_at,
            u.user_id, u.full_name, u.username, u.profile_picture,
            (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.post_id) AS comment_count,
            (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.post_id) AS like_count
        FROM posts p
        JOIN users u ON p.user_id = u.user_id
        WHERE p.post_id = ?`,
        [postId]
    );

    if (rows.length === 0) {
        throw new Error('Post not found.');
    }

    const row = rows[0];

    return {
        post_id: row.post_id,
        content: row.content,
        image_url: row.image_url,
        created_at: row.created_at,
        updated_at: row.updated_at,
        comment_count: row.comment_count,
        like_count: row.like_count,
        author: {
            user_id: row.user_id,
            full_name: row.full_name,
            username: row.username,
            profile_picture: row.profile_picture
        }
    };
};

const updatePost = async (postId, userId, content, newImageUrl) => {
    const [posts] = await pool.execute(
        'SELECT user_id, content, image_url FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const post = posts[0];

    if (post.user_id !== userId) {
        throw new Error('Unauthorized to update this post.');
    }

    let query = 'UPDATE posts SET updated_at = NOW()';
    const params = [];

    if (content !== undefined) {
        query += ', content = ?';
        params.push(content || null);
    }

    if (newImageUrl) {
        query += ', image_url = ?';
        params.push(newImageUrl);
        
        // Delete old image asynchronously
        if (post.image_url) {
            const oldImagePath = path.join(__dirname, '../../uploads/posts', post.image_url);
            fs.promises.unlink(oldImagePath).catch(e => {
                if (e.code !== 'ENOENT') console.error('Failed to delete old post image:', e);
            });
        }
    }

    // Validation to prevent empty post
    const finalContent = content !== undefined ? content : post.content;
    const finalImage = newImageUrl ? newImageUrl : post.image_url;

    if (!finalContent && !finalImage) {
        throw new Error('Post must contain either content or an image.');
    }

    query += ' WHERE post_id = ?';
    params.push(postId);

    await pool.execute(query, params);
};

const deletePost = async (postId, userId) => {
    const [posts] = await pool.execute(
        'SELECT user_id, image_url FROM posts WHERE post_id = ?',
        [postId]
    );

    if (posts.length === 0) {
        throw new Error('Post not found.');
    }

    const post = posts[0];

    if (post.user_id !== userId) {
        throw new Error('Unauthorized to delete this post.');
    }

    // Delete image asynchronously if exists
    if (post.image_url) {
        const imagePath = path.join(__dirname, '../../uploads/posts', post.image_url);
        fs.promises.unlink(imagePath).catch(e => {
            if (e.code !== 'ENOENT') console.error('Failed to delete post image:', e);
        });
    }

    // Note: Do NOT delete comments or likes yet, as per requirements.

    await pool.execute(
        'DELETE FROM posts WHERE post_id = ?',
        [postId]
    );
};

module.exports = {
    createPost,
    getFeed,
    getPostById,
    updatePost,
    deletePost
};
