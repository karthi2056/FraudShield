import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import { getOwnAccount, getBalance, getOwnUpi, verifyRecipient, addBeneficiary, getBeneficiaries, removeBeneficiary } from "../controllers/bankingController.js";






const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/account', getOwnAccount);
router.get('/balance', getBalance);
router.get('/upi', getOwnUpi);
router.get('/recipients/verify/:upiId', verifyRecipient);
router.post('/beneficiaries', addBeneficiary);
router.get('/beneficiaries', getBeneficiaries);
router.delete('/beneficiaries/:id', removeBeneficiary);

export default router;
