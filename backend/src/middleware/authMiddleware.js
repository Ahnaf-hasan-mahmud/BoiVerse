const { verifyToken } = require('../utils/jwt');
const { isTokenBlocklisted } = require('../utils/tokenBlocklist');

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            error: null
        });
    }

    const token = authHeader.split(' ')[1];

    if (isTokenBlocklisted(token)) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            error: null
        });
    }

    try {
        const decoded = verifyToken(token);
        req.user = decoded; // Attach user info to request
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            error: null
        });
    }
};

module.exports = { authenticate };
