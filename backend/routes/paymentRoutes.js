const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const { sendMoney, verifyQr } = require('../controllers/paymentController');

const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));
router.post('/send', sendMoney);
router.post('/qr/verify', verifyQr);

module.exports = router;
