const adminMiddleware = (req, res, next) => {
    // Requires authenticate middleware to have run first
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized. User information not found.',
            error: null
        });
    }

    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
            success: false,
            message: 'Forbidden. Admin access required.',
            error: null
        });
    }

    next();
};

module.exports = adminMiddleware;
