const express = require('express');
const { 
    getMyProfile, 
    getPublicProfile, 
    updateProfile 
} = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const profileUploadMiddleware = require('../middleware/profileUploadMiddleware');
const { validateUpdateProfile } = require('../middleware/userValidation');

const router = express.Router();

// Protected routes
router.get('/profile', authenticate, getMyProfile);
router.put('/profile', authenticate, profileUploadMiddleware, validateUpdateProfile, updateProfile);

// Public route with parameter (Must be at the end of routes)
router.get('/:id', getPublicProfile);

module.exports = router;
