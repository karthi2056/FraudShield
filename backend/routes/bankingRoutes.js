const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const {
    getOwnAccount,
    getBalance,
    getOwnUpi,
    verifyRecipient,
    addBeneficiary,
    getBeneficiaries,
    removeBeneficiary
} = require('../controllers/bankingController');

const router = express.Router();

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.get('/account', getOwnAccount);
router.get('/balance', getBalance);
router.get('/upi', getOwnUpi);
router.get('/recipients/verify/:upiId', verifyRecipient);
router.post('/beneficiaries', addBeneficiary);
router.get('/beneficiaries', getBeneficiaries);
router.delete('/beneficiaries/:id', removeBeneficiary);

module.exports = router;
