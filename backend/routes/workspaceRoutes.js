const express = require('express');
const Activity = require('../models/Activity');
const ChatMessage = require('../models/ChatMessage');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');

const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/activity', async (req, res, next) => {
    try {
        const activity = await Activity.find()
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        res.status(200).json(activity);
    } catch (error) {
        next(error);
    }
});

router.get('/messages', async (req, res, next) => {
    try {
        const messages = await ChatMessage.find()
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.status(200).json(messages.reverse());
    } catch (error) {
        next(error);
    }
});

module.exports = router;
