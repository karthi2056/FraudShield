
const express = require('express');
const router = express.Router();

const {
    createTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
} = require('../controllers/transactionController');

const validateTransaction = require('../middleware/validateTransaction');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/', getTransactions);
router.post('/', requireRole('admin'), validateTransaction, createTransaction);
router.put('/:id', requireRole('admin'), validateTransaction, updateTransaction);
router.delete('/:id', requireRole('admin'), deleteTransaction);

module.exports = router;
