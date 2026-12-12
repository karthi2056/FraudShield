const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const {
    getDashboard,
    getCustomers,
    getAccounts,
    getTransactions
} = require('../controllers/adminController');

const router = express.Router();

router.use(authMiddleware, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/customers', getCustomers);
router.get('/accounts', getAccounts);
router.get('/transactions', getTransactions);

module.exports = router;
