import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import { sendMoney, verifyQr } from "../controllers/paymentController.js";






const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));
router.post('/send', sendMoney);
router.post('/qr/verify', verifyQr);

export default router;
