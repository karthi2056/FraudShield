import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import { getAlerts, getAlert, reviewAlert, setAccountStatus, getAuditLogs } from "../controllers/fraudController.js";






const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/alerts', getAlerts);
router.get('/alerts/:id', getAlert);
router.patch('/alerts/:id/review', requireRole('admin'), reviewAlert);
router.patch('/accounts/:id/status', requireRole('admin'), setAccountStatus);
router.get('/audit-logs', requireRole('admin'), getAuditLogs);

export default router;
