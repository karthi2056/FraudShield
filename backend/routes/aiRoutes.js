import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import aiRateLimit from "../middleware/aiRateLimit.js";
import aiController from "../controllers/aiController.js";







const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));
router.post('/help', aiRateLimit, aiController.getHelp);

export default router;
