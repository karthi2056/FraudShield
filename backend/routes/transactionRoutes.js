import express from "express";
import { createTransaction, getTransactions, updateTransaction, deleteTransaction } from "../controllers/transactionController.js";
import validateTransaction from "../middleware/validateTransaction.js";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";



const router = express.Router();







router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/', getTransactions);
router.post('/', requireRole('admin'), validateTransaction, createTransaction);
router.put('/:id', requireRole('admin'), validateTransaction, updateTransaction);
router.delete('/:id', requireRole('admin'), deleteTransaction);

export default router;
