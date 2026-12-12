import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";





const router = express.Router();

router.get('/employee/dashboard', authMiddleware, requireRole('employee'), (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

router.get('/manager/dashboard', authMiddleware, requireRole('manager'), (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

export default router;
