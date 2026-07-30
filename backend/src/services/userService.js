const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

const getMyProfile = async (userId) => {
    const [users] = await pool.execute(
        `SELECT user_id, full_name, username, email, location, profile_picture, bio, points, created_at 
         FROM users 
         WHERE user_id = ?`,
        [userId]
    );

    if (users.length === 0) {
        throw new Error('User not found.');
    }

    return users[0];
};

const getPublicProfile = async (userId) => {
    const [users] = await pool.execute(
        `SELECT user_id, full_name, username, location, profile_picture, bio, points, created_at 
         FROM users 
         WHERE user_id = ?`,
        [userId]
    );

    if (users.length === 0) {
        throw new Error('User not found.');
    }

    return users[0];
};

const updateProfile = async (userId, updateData, newProfilePicture) => {
    // Check if user exists and get old profile picture
    const [users] = await pool.execute(
        'SELECT profile_picture FROM users WHERE user_id = ?',
        [userId]
    );

    if (users.length === 0) {
        throw new Error('User not found.');
    }

    const user = users[0];

    // Build dynamic query for allowed fields
    let query = 'UPDATE users SET ';
    const params = [];
    const fields = ['full_name', 'location', 'bio'];

    let hasUpdates = false;
    fields.forEach(field => {
        if (updateData[field] !== undefined) {
            query += `${field} = ?, `;
            params.push(updateData[field]);
            hasUpdates = true;
        }
    });

    if (newProfilePicture) {
        query += 'profile_picture = ?, ';
        params.push(newProfilePicture);
        hasUpdates = true;
        
        // Delete old profile picture from disk asynchronously
        if (user.profile_picture) {
            const oldImagePath = path.join(__dirname, '../../uploads/profile', user.profile_picture);
            fs.promises.unlink(oldImagePath).catch(err => {
                if (err.code !== 'ENOENT') {
                    console.error('Failed to delete old profile picture:', err);
                }
            });
        }
    }

    if (!hasUpdates) {
        return; // Nothing to update
    }

    query = query.slice(0, -2); // Remove trailing comma and space
    query += ' WHERE user_id = ?';
    params.push(userId);

    await pool.execute(query, params);
};

const getTopContributors = async (limit = 5) => {
    const limitNum = parseInt(limit, 10) || 5;
    const [users] = await pool.execute(
        `SELECT user_id, full_name, username, profile_picture, points 
         FROM users 
         ORDER BY points DESC 
         LIMIT ${limitNum}`
    );
    return users;
};

module.exports = {
    getMyProfile,
    getPublicProfile,
    updateProfile,
    getTopContributors
};
