import express from "express";
import Activity from "../models/Activity.js";
import ChatMessage from "../models/ChatMessage.js";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";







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

export default router;
