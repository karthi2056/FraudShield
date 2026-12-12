const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');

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

module.exports = router;
