import mongoose from "mongoose";
import FraudAlert from "../models/FraudAlert.js";
import AuditLog from "../models/AuditLog.js";
import BankAccount from "../models/BankAccount.js";
import { approveHeldPayment, rejectHeldPayment } from "../services/paymentService.js";







const getAlerts = async (req, res, next) => {
    try {
        const filter = req.user.role === 'admin' ? {} : { customer: req.user.id };
        const alerts = await FraudAlert.find(filter)
            .populate('transaction', 'referenceId amountPaise status riskScore riskDecision')
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ success: true, alerts });
    } catch (error) {
        return next(error);
    }
};

const getAlert = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid fraud alert ID' });
        }

        const filter = req.user.role === 'admin'
            ? { _id: req.params.id }
            : { _id: req.params.id, customer: req.user.id };
        const alert = await FraudAlert.findOne(filter)
            .populate('transaction')
            .populate('customer', 'name email')
            .populate('reviewedBy', 'name email')
            .lean();
        if (!alert) {
            return res.status(404).json({ success: false, message: 'Fraud alert not found' });
        }

        return res.status(200).json({ success: true, alert });
    } catch (error) {
        return next(error);
    }
};

const reviewAlert = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid fraud alert ID' });
        }

        const action = String(req.body.action || '').trim().toLowerCase();
        const remarks = typeof req.body.remarks === 'string'
            ? req.body.remarks.trim()
            : '';

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Action must be approve or reject' });
        }
        if (remarks.length > 1000) {
            return res.status(400).json({ success: false, message: 'Remarks are too long' });
        }

        const alert = await FraudAlert.findById(req.params.id);
        if (!alert) {
            return res.status(404).json({ success: false, message: 'Fraud alert not found' });
        }

        if (action === 'approve') {
            await approveHeldPayment({
                transactionId: alert.transaction,
                reviewerId: req.user.id
            });
            alert.status = 'Approved';
        } else {
            await rejectHeldPayment({ transactionId: alert.transaction });
            alert.status = 'Rejected';
        }

        alert.reviewedBy = req.user.id;
        alert.reviewRemarks = remarks;
        alert.reviewedAt = new Date();
        await alert.save();

        await AuditLog.create({
            actor: req.user.id,
            action: action === 'approve'
                ? 'fraud_alert.approved'
                : 'fraud_alert.rejected',
            entityType: 'FraudAlert',
            entityId: alert._id,
            details: {
                transactionId: alert.transaction,
                remarks
            }
        });

        return res.status(200).json({
            success: true,
            message: action === 'approve'
                ? 'Held payment approved and executed'
                : 'Held payment rejected',
            alert
        });
    } catch (error) {
        return next(error);
    }
};

const setAccountStatus = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid account ID' });
        }

        const status = String(req.body.status || '').trim();
        if (!['Active', 'Frozen', 'Closed'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be Active, Frozen, or Closed'
            });
        }

        const account = await BankAccount.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );
        if (!account) {
            return res.status(404).json({ success: false, message: 'Bank account not found' });
        }

        await AuditLog.create({
            actor: req.user.id,
            action: 'bank_account.status_changed',
            entityType: 'BankAccount',
            entityId: account._id,
            details: { status, remarks: req.body.remarks || '' }
        });

        return res.status(200).json({ success: true, account });
    } catch (error) {
        return next(error);
    }
};

const getAuditLogs = async (req, res, next) => {
    try {
        const logs = await AuditLog.find()
            .populate('actor', 'name email role')
            .sort({ createdAt: -1 })
            .limit(200)
            .lean();
        return res.status(200).json({ success: true, logs });
    } catch (error) {
        return next(error);
    }
};

export { getAlerts, getAlert, reviewAlert, setAccountStatus, getAuditLogs };
export default {
    getAlerts,
    getAlert,
    reviewAlert,
    setAccountStatus,
    getAuditLogs
};
