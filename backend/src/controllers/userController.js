const userService = require('../services/userService');

const getMyProfile = async (req, res, next) => {
    try {
        const userId = req.user.user_id; // Extracted from JWT
        const user = await userService.getMyProfile(userId);

        res.status(200).json({
            success: true,
            message: 'Profile retrieved successfully.',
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

const getPublicProfile = async (req, res, next) => {
    try {
        const userId = req.params.id;
        const user = await userService.getPublicProfile(userId);

        res.status(200).json({
            success: true,
            message: 'Public profile retrieved successfully.',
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

const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const updateData = req.body;

        let newProfilePicture = null;
        if (req.file) {
            newProfilePicture = req.file.filename;
        }

        await userService.updateProfile(userId, updateData, newProfilePicture);

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            data: null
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

const getTopContributors = async (req, res, next) => {
    try {
        const users = await userService.getTopContributors(5);

        res.status(200).json({
            success: true,
            message: 'Top contributors retrieved successfully.',
            data: { users }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyProfile,
    getPublicProfile,
    updateProfile,
    getTopContributors
};
