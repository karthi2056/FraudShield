import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import { recordWorkspaceActivity } from "../services/workspaceActivity.js";






const createTransaction = async (req, res, next) => {
    try {
        const status = req.body.amount > 50000 ? 'Fraud' : 'Safe';

        const transaction = await Transaction.create({
            ...req.body,
            status
        });

        await recordWorkspaceActivity(req, 'transaction.created', 'Added a transaction');

        res.status(201).json({
            message: 'Transaction added successfully',
            transaction
        });
    } catch (error) {
        next(error);
    }
};

const getTransactions = async (req, res, next) => {
    try {
        const filter = req.user.role === 'admin'
            ? {}
            : {
                $or: [
                    { senderUser: req.user.id },
                    { recipientUser: req.user.id }
                ]
            };

        const transactions = await Transaction.find(filter).sort({ createdAt: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        next(error);
    }
};

const updateTransaction = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid transaction ID' });
        }

        const status = req.body.amount > 50000 ? 'Fraud' : 'Safe';

        const transaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            { ...req.body, status },
            { new: true, runValidators: true }
        );

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        await recordWorkspaceActivity(req, 'transaction.updated', 'Updated a transaction');

        res.json({
            message: 'Transaction updated successfully',
            transaction
        });
    } catch (error) {
        next(error);
    }
};

const deleteTransaction = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid transaction ID' });
        }

        const transaction = await Transaction.findByIdAndDelete(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        await recordWorkspaceActivity(req, 'transaction.deleted', 'Deleted a transaction');

        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export { createTransaction, getTransactions, updateTransaction, deleteTransaction };
export default {
    createTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
};
