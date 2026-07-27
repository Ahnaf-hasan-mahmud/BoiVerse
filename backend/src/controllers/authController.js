const authService = require('../services/authService');

const register = async (req, res, next) => {
    try {
        const { full_name, username, email, password } = req.body;

        const data = await authService.registerUser({ full_name, username, email, password });

        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'User with this email or username already exists.') {
            return res.status(409).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const data = await authService.loginUser(email, password);

        res.status(200).json({
            success: true,
            message: 'User logged in successfully.',
            data
        });
    } catch (error) {
        if (error.message === 'Invalid email or password.') {
            return res.status(401).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.user_id; // Extracted from JWT
        const user = await authService.getUserProfile(userId);

        res.status(200).json({
            success: true,
            message: 'User profile retrieved successfully.',
            data: { user }
        });
    } catch (error) {
        if (error.message === 'User not found.') {
            return res.status(404).json({
                success: false,
                message: error.message,
                error: null
            });
        }
        next(error);
    }
};

const { addToBlocklist } = require('../utils/tokenBlocklist');

const logout = (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        addToBlocklist(token);
    }

    res.status(200).json({
        success: true,
        message: 'User logged out successfully.',
        data: null
    });
};

module.exports = {
    register,
    login,
    getProfile,
    logout
};
