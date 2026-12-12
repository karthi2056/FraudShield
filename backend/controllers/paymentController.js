import { sendPayment, parseAmountPaise } from "../services/paymentService.js";
import { verifyRecipient } from "./bankingController.js";



const sendMoney = async (req, res, next) => {
    try {
        const amountPaise = parseAmountPaise(req.body);
        const idempotencyKey = String(
            req.headers['idempotency-key'] || req.body.idempotencyKey || ''
        ).trim();

        const result = await sendPayment({
            userId: req.user.id,
            recipientUpiId: req.body.recipientUpiId,
            amountPaise,
            description: req.body.description,
            idempotencyKey,
            paymentType: req.body.paymentType === 'QR' ? 'QR' : 'UPI'
        });

        const transaction = result.transaction;
        return res.status(result.duplicate ? 200 : 201).json({
            success: true,
            duplicate: result.duplicate,
            message: result.duplicate
                ? 'Existing payment returned'
                : transaction.status === 'Completed'
                    ? 'Payment completed successfully'
                    : 'Payment result recorded',
            transaction: {
                id: transaction._id,
                referenceId: transaction.referenceId,
                amountPaise: transaction.amountPaise,
                status: transaction.status,
                riskScore: transaction.riskScore,
                riskDecision: transaction.riskDecision,
                completedAt: transaction.completedAt,
                createdAt: transaction.createdAt
            }
        });
    } catch (error) {
        return next(error);
    }
};

const verifyQr = async (req, res, next) => {
    const payload = String(req.body.payload || req.body.upiId || '').trim();
    if (!payload) {
        return res.status(400).json({ success: false, message: 'QR payload is required' });
    }

    const upiId = payload.startsWith('fraudshield://pay/')
        ? payload.slice('fraudshield://pay/'.length)
        : payload;

    req.params.upiId = encodeURIComponent(upiId);

    return verifyRecipient(req, res, next);
};

export { sendMoney, verifyQr };
export default { sendMoney, verifyQr };
