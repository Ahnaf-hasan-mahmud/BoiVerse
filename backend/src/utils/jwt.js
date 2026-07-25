const jwt = require('jsonwebtoken');

const generateToken = (user_id, role) => {
    return jwt.sign({ user_id, role }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = { generateToken, verifyToken };
