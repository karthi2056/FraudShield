import mongoose from "mongoose";
import User from "../models/User.js";
import BankAccount from "../models/BankAccount.js";
import Transaction from "../models/Transaction.js";
import FraudAlert from "../models/FraudAlert.js";







const getDashboard = async (req, res, next) => {
    try {
        const [
            totalCustomers,
            activeAccounts,
            totalAccounts,
            transactions,
            suspiciousAlerts,
            criticalAlerts,
            recentAlerts
        ] = await Promise.all([
            User.countDocuments({ role: { $in: ['customer', 'member'] } }),
            BankAccount.countDocuments({ status: 'Active' }),
            BankAccount.countDocuments(),
            Transaction.find().select('amountPaise amount status riskScore createdAt').lean(),
            FraudAlert.countDocuments({ status: { $in: ['New', 'Under Review'] } }),
            FraudAlert.countDocuments({ riskLevel: 'Critical', status: { $in: ['New', 'Under Review'] } }),
            FraudAlert.find()
                .populate('customer', 'name email')
                .populate('transaction', 'referenceId amountPaise status riskScore')
                .sort({ createdAt: -1 })
                .limit(10)
                .lean()
        ]);

        const transactionValuePaise = transactions.reduce((sum, item) => (
            sum + (item.amountPaise || Math.round((item.amount || 0) * 100))
        ), 0);

        return res.status(200).json({
            success: true,
            analytics: {
                totalCustomers,
                totalAccounts,
                activeAccounts,
                totalTransactions: transactions.length,
                transactionValuePaise,
                completedTransactions: transactions.filter((item) => item.status === 'Completed').length,
                failedTransactions: transactions.filter((item) => ['Failed', 'Rejected'].includes(item.status)).length,
                heldTransactions: transactions.filter((item) => item.status === 'On Hold').length,
                suspiciousAlerts,
                criticalAlerts,
                recentAlerts
            }
        });
    } catch (error) {
        return next(error);
    }
};

const getCustomers = async (req, res, next) => {
    try {
        const customers = await User.find({ role: { $in: ['customer', 'member'] } })
            .select('-password')
            .sort({ createdAt: -1 })
            .lean();
        const customerIds = customers.map((item) => item._id);
        const accounts = await BankAccount.find({ user: { $in: customerIds } })
            .select('user accountNumber upiId balancePaise status accountType')
            .lean();
        const accountByUser = new Map(accounts.map((account) => [account.user.toString(), account]));

        return res.status(200).json({
            success: true,
            customers: customers.map((customer) => ({
                ...customer,
                account: accountByUser.get(customer._id.toString()) || null
            }))
        });
    } catch (error) {
        return next(error);
    }
};

const getAccounts = async (req, res, next) => {
    try {
        const accounts = await BankAccount.find()
            .populate('user', 'name email role mobile')
            .sort({ createdAt: -1 })
            .lean();
        return res.status(200).json({ success: true, accounts });
    } catch (error) {
        return next(error);
    }
};

const getTransactions = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.status) {
            filter.status = req.query.status;
        }
        if (req.query.from || req.query.to) {
            filter.createdAt = {};
            if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
            if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
        }
        if (req.query.referenceId) {
            filter.referenceId = { $regex: String(req.query.referenceId), $options: 'i' };
        }
        if (req.query.riskMin) {
            const riskMin = Number(req.query.riskMin);
            if (Number.isInteger(riskMin) && riskMin >= 0 && riskMin <= 100) {
                filter.riskScore = { $gte: riskMin };
            }
        }

        const transactions = await Transaction.find(filter)
            .populate('senderUser', 'name email')
            .populate('recipientUser', 'name email')
            .populate('senderAccount', 'accountNumber upiId')
            .populate('recipientAccount', 'accountNumber upiId')
            .sort({ createdAt: -1 })
            .limit(500)
            .lean();

        return res.status(200).json({ success: true, transactions });
    } catch (error) {
        return next(error);
    }
};

export { getDashboard, getCustomers, getAccounts, getTransactions };
export default {
    getDashboard,
    getCustomers,
    getAccounts,
    getTransactions
};
