
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    let decoded;

    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Please login first'
            });
        }

        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }

    try {
        const user = await User.findById(decoded.id).select('name role isActive');

        if (!user || user.isActive === false) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            role: user.role || 'customer'
        };

        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = authMiddleware;
