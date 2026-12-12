const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const {
    getAlerts,
    getAlert,
    reviewAlert,
    setAccountStatus,
    getAuditLogs
} = require('../controllers/fraudController');

const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/alerts', getAlerts);
router.get('/alerts/:id', getAlert);
router.patch('/alerts/:id/review', requireRole('admin'), reviewAlert);
router.patch('/accounts/:id/status', requireRole('admin'), setAccountStatus);
router.get('/audit-logs', requireRole('admin'), getAuditLogs);

module.exports = router;
