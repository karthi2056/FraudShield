const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const aiRateLimit = require('../middleware/aiRateLimit');
const aiController = require('../controllers/aiController');

const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));
router.post('/help', aiRateLimit, aiController.getHelp);

module.exports = router;
