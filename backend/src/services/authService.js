const pool = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');

const registerUser = async (userData) => {
    let { full_name, username, email, password } = userData;
    email = email.trim().toLowerCase();

    // Check if user already exists
    const [existingUsers] = await pool.execute(
        'SELECT user_id FROM users WHERE email = ? OR username = ? LIMIT 1',
        [email, username]
    );

    if (existingUsers.length > 0) {
        throw new Error('User with this email or username already exists.');
    }

    const hashedPassword = await hashPassword(password);

    // Insert new user
    const [result] = await pool.execute(
        'INSERT INTO users (full_name, username, email, password, created_at) VALUES (?, ?, ?, ?, NOW())',
        [full_name, username, email, hashedPassword]
    );

    const user_id = result.insertId;
    const role = 'user'; // Assuming a default role of user
    const token = generateToken(user_id, role);

    return {
        token,
        user: {
            user_id,
            full_name,
            username,
            email,
            profile_picture: null,
            role
        }
    };
};

const loginUser = async (email, password) => {
    email = email.trim().toLowerCase();

    // Find user by email
    const [users] = await pool.execute(
        'SELECT user_id, full_name, username, email, password, profile_picture, role FROM users WHERE email = ?',
        [email]
    );

    if (users.length === 0) {
        throw new Error('Invalid email or password.');
    }

    const user = users[0];

    // Check password
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
        throw new Error('Invalid email or password.');
    }

    const token = generateToken(user.user_id, user.role);

    return {
        token,
        user: {
            user_id: user.user_id,
            full_name: user.full_name,
            username: user.username,
            email: user.email,
            profile_picture: user.profile_picture,
            role: user.role
        }
    };
};

const getUserProfile = async (userId) => {
    const [users] = await pool.execute(
        'SELECT user_id, full_name, username, email, location, profile_picture, bio, points, role, status, created_at FROM users WHERE user_id = ?',
        [userId]
    );

    if (users.length === 0) {
        throw new Error('User not found.');
    }

    return users[0];
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile
};
