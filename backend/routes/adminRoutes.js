import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import { getDashboard, getCustomers, getAccounts, getTransactions } from "../controllers/adminController.js";






const router = express.Router();

router.use(authMiddleware, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/customers', getCustomers);
router.get('/accounts', getAccounts);
router.get('/transactions', getTransactions);

export default router;
