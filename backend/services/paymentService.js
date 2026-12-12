import mongoose from "mongoose";
import BankAccount from "../models/BankAccount.js";
import Transaction from "../models/Transaction.js";
import LedgerEntry from "../models/LedgerEntry.js";
import IdempotencyRecord from "../models/IdempotencyRecord.js";
import crypto from "crypto";
import { evaluateFraud, createFraudAlert } from "./fraudEngine.js";









const isReplicaSet = () => {
    const topologyType = mongoose.connection.client?.topology?.description?.type;
    return topologyType === 'ReplicaSetWithPrimary';
};

const parseAmountPaise = (body) => {
    if (body.amountPaise !== undefined) {
        if (!/^\d+$/.test(String(body.amountPaise))) return null;
        return Number(body.amountPaise);
    }

    if (body.amount !== undefined) {
        const match = String(body.amount).trim().match(/^(\d+)(?:\.(\d{1,2}))?$/);
        if (!match) return null;
        return Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'));
    }

    return null;
};

const sendPayment = async ({ userId, recipientUpiId, amountPaise, description, idempotencyKey, paymentType }) => {
    if (!idempotencyKey) {
        throw Object.assign(new Error('Idempotency key is required'), { statusCode: 400 });
    }

    if (!Number.isSafeInteger(amountPaise) || amountPaise < 1) {
        throw Object.assign(new Error('Amount must be a positive paise value'), { statusCode: 400 });
    }

    const perTransactionLimit = Number(process.env.PER_TRANSACTION_LIMIT_PAISE || 10000000);
    if (amountPaise > perTransactionLimit) {
        throw Object.assign(new Error('Amount exceeds the per-transaction limit'), { statusCode: 400 });
    }

    const existing = await IdempotencyRecord.findOne({ user: userId, key: idempotencyKey }).populate('transaction');
    if (existing?.transaction) {
        return { duplicate: true, transaction: existing.transaction };
    }
    if (existing) {
        throw Object.assign(new Error('Payment request is already being processed'), { statusCode: 409 });
    }

    const sender = await BankAccount.findOne({ user: userId });
    if (!sender) throw Object.assign(new Error('Demo bank account not found'), { statusCode: 404 });
    if (sender.status !== 'Active') {
        throw Object.assign(new Error('Sender account is not active'), { statusCode: 400 });
    }

    const recipient = await BankAccount.findOne({ upiId: String(recipientUpiId || '').trim().toLowerCase() });
    if (!recipient) throw Object.assign(new Error('Invalid recipient UPI ID'), { statusCode: 404 });
    if (recipient.status !== 'Active') {
        throw Object.assign(new Error('Recipient account is not active'), { statusCode: 400 });
    }
    if (recipient._id.equals(sender._id)) {
        throw Object.assign(new Error('Cannot transfer money to your own account'), { statusCode: 400 });
    }
    if (sender.balancePaise < amountPaise) {
        throw Object.assign(new Error('Insufficient balance'), { statusCode: 400 });
    }

    const fraudResult = await evaluateFraud({
        sender,
        recipient,
        senderUserId: userId,
        amountPaise
    });

    let idempotency;
    try {
        idempotency = await IdempotencyRecord.create({ user: userId, key: idempotencyKey, status: 'Processing' });
    } catch (error) {
        if (error?.code === 11000) {
            const duplicate = await IdempotencyRecord.findOne({ user: userId, key: idempotencyKey }).populate('transaction');
            if (duplicate?.transaction) return { duplicate: true, transaction: duplicate.transaction };
        }
        throw error;
    }

    const referenceId = `FS${Date.now()}${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const transaction = await Transaction.create({
        referenceId,
        senderAccount: sender._id,
        recipientAccount: recipient._id,
        senderUser: userId,
        recipientUser: recipient.user,
        amountPaise,
        amount: amountPaise / 100,
        description: description || '',
        paymentType: paymentType || 'UPI',
        transactionType: 'UPI',
        customerName: 'Simulated UPI Transfer',
        location: 'Digital Banking',
        status: fraudResult.riskDecision === 'Hold'
            ? 'On Hold'
            : fraudResult.riskDecision === 'Block'
                ? 'Rejected'
                : 'Processing',
        riskScore: fraudResult.score,
        riskDecision: fraudResult.riskDecision,
        idempotencyKey
    });

    if (fraudResult.riskDecision === 'Hold' || fraudResult.riskDecision === 'Block') {
        await createFraudAlert({
            transaction,
            customer: userId,
            result: fraudResult
        });
        await IdempotencyRecord.updateOne(
            { _id: idempotency._id },
            {
                transaction: transaction._id,
                status: fraudResult.riskDecision === 'Hold' ? 'On Hold' : 'Rejected'
            }
        );
        return {
            duplicate: false,
            transaction: await Transaction.findById(transaction._id)
        };
    }

    await IdempotencyRecord.updateOne({ _id: idempotency._id }, { transaction: transaction._id });

    if (isReplicaSet()) {
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                const senderLocked = await BankAccount.findOne({
                    _id: sender._id,
                    status: 'Active',
                    balancePaise: { $gte: amountPaise }
                }).session(session);
                const recipientLocked = await BankAccount.findOne({
                    _id: recipient._id,
                    status: 'Active'
                }).session(session);
                if (!senderLocked || !recipientLocked) {
                    throw Object.assign(new Error('Payment no longer eligible'), { statusCode: 400 });
                }

                await BankAccount.updateOne(
                    { _id: senderLocked._id },
                    { $inc: { balancePaise: -amountPaise } },
                    { session }
                );
                await BankAccount.updateOne(
                    { _id: recipientLocked._id },
                    { $inc: { balancePaise: amountPaise } },
                    { session }
                );

                await LedgerEntry.create([
                    {
                        transaction: transaction._id,
                        referenceId,
                        account: senderLocked._id,
                        user: userId,
                        direction: 'Debit',
                        amountPaise,
                        balanceBeforePaise: senderLocked.balancePaise,
                        balanceAfterPaise: senderLocked.balancePaise - amountPaise
                    },
                    {
                        transaction: transaction._id,
                        referenceId,
                        account: recipientLocked._id,
                        user: recipientLocked.user,
                        direction: 'Credit',
                        amountPaise,
                        balanceBeforePaise: recipientLocked.balancePaise,
                        balanceAfterPaise: recipientLocked.balancePaise + amountPaise
                    }
                ], { session });

                await Transaction.updateOne(
                    { _id: transaction._id },
                    { $set: { status: 'Completed', completedAt: new Date(), amount: amountPaise / 100 } },
                    { session }
                );
            });
        } finally {
            await session.endSession();
        }

        await IdempotencyRecord.updateOne({ _id: idempotency._id }, { status: 'Completed' });
        return { duplicate: false, transaction: await Transaction.findById(transaction._id) };
    }

    const senderCurrent = await BankAccount.findOneAndUpdate(
        { _id: sender._id, status: 'Active', balancePaise: { $gte: amountPaise } },
        { $inc: { balancePaise: -amountPaise } },
        { new: true }
    );
    if (!senderCurrent) {
        await Transaction.updateOne({ _id: transaction._id }, { $set: { status: 'Failed' } });
        await IdempotencyRecord.updateOne({ _id: idempotency._id }, { status: 'Failed' });
        throw Object.assign(new Error('Insufficient balance or inactive sender account'), { statusCode: 400 });
    }

    const recipientCurrent = await BankAccount.findOneAndUpdate(
        { _id: recipient._id, status: 'Active' },
        { $inc: { balancePaise: amountPaise } },
        { new: true }
    );
    if (!recipientCurrent) {
        await BankAccount.updateOne({ _id: sender._id }, { $inc: { balancePaise: amountPaise } });
        await Transaction.updateOne({ _id: transaction._id }, { $set: { status: 'Failed' } });
        await IdempotencyRecord.updateOne({ _id: idempotency._id }, { status: 'Failed' });
        throw Object.assign(new Error('Recipient account is no longer active'), { statusCode: 400 });
    }

    await LedgerEntry.create([
        {
            transaction: transaction._id,
            referenceId,
            account: sender._id,
            user: userId,
            direction: 'Debit',
            amountPaise,
            balanceBeforePaise: sender.balancePaise,
            balanceAfterPaise: sender.balancePaise - amountPaise
        },
        {
            transaction: transaction._id,
            referenceId,
            account: recipient._id,
            user: recipient.user,
            direction: 'Credit',
            amountPaise,
            balanceBeforePaise: recipient.balancePaise,
            balanceAfterPaise: recipient.balancePaise + amountPaise
        }
    ]);

    await Transaction.updateOne(
        { _id: transaction._id },
        { $set: { status: 'Completed', completedAt: new Date() } }
    );
    await IdempotencyRecord.updateOne({ _id: idempotency._id }, { status: 'Completed' });
    return { duplicate: false, transaction: await Transaction.findById(transaction._id) };
};

const approveHeldPayment = async ({ transactionId, reviewerId }) => {
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
        throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });
    }
    if (transaction.status !== 'On Hold') {
        throw Object.assign(new Error('Only held payments can be approved'), { statusCode: 400 });
    }

    const existingLedger = await LedgerEntry.exists({ transaction: transaction._id });
    if (existingLedger) {
        throw Object.assign(new Error('Payment has already been executed'), { statusCode: 409 });
    }

    const sender = await BankAccount.findById(transaction.senderAccount);
    const recipient = await BankAccount.findById(transaction.recipientAccount);
    if (!sender || !recipient) {
        throw Object.assign(new Error('Account no longer exists'), { statusCode: 400 });
    }
    if (sender.status !== 'Active' || recipient.status !== 'Active') {
        throw Object.assign(new Error('Sender or recipient account is no longer active'), { statusCode: 400 });
    }
    if (sender.balancePaise < transaction.amountPaise) {
        throw Object.assign(new Error('Insufficient balance for held payment'), { statusCode: 400 });
    }

    const amountPaise = transaction.amountPaise;
    const senderUpdated = await BankAccount.findOneAndUpdate(
        { _id: sender._id, status: 'Active', balancePaise: { $gte: amountPaise } },
        { $inc: { balancePaise: -amountPaise } },
        { new: true }
    );
    if (!senderUpdated) {
        throw Object.assign(new Error('Held payment could not be debited safely'), { statusCode: 409 });
    }

    const recipientUpdated = await BankAccount.findOneAndUpdate(
        { _id: recipient._id, status: 'Active' },
        { $inc: { balancePaise: amountPaise } },
        { new: true }
    );
    if (!recipientUpdated) {
        await BankAccount.updateOne({ _id: sender._id }, { $inc: { balancePaise: amountPaise } });
        throw Object.assign(new Error('Held payment could not be credited safely'), { statusCode: 409 });
    }

    await LedgerEntry.create([
        {
            transaction: transaction._id,
            referenceId: transaction.referenceId,
            account: sender._id,
            user: transaction.senderUser,
            direction: 'Debit',
            amountPaise,
            balanceBeforePaise: sender.balancePaise,
            balanceAfterPaise: sender.balancePaise - amountPaise
        },
        {
            transaction: transaction._id,
            referenceId: transaction.referenceId,
            account: recipient._id,
            user: transaction.recipientUser,
            direction: 'Credit',
            amountPaise,
            balanceBeforePaise: recipient.balancePaise,
            balanceAfterPaise: recipient.balancePaise + amountPaise
        }
    ]);

    transaction.status = 'Completed';
    transaction.completedAt = new Date();
    transaction.riskDecision = 'Approve';
    await transaction.save();

    await IdempotencyRecord.updateOne(
        { user: transaction.senderUser, key: transaction.idempotencyKey },
        { status: 'Completed', transaction: transaction._id }
    );

    return transaction;
};

const rejectHeldPayment = async ({ transactionId }) => {
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
        throw Object.assign(new Error('Transaction not found'), { statusCode: 404 });
    }
    if (transaction.status !== 'On Hold') {
        throw Object.assign(new Error('Only held payments can be rejected'), { statusCode: 400 });
    }

    transaction.status = 'Rejected';
    await transaction.save();
    await IdempotencyRecord.updateOne(
        { user: transaction.senderUser, key: transaction.idempotencyKey },
        { status: 'Rejected', transaction: transaction._id }
    );
    return transaction;
};

export { sendPayment, parseAmountPaise, approveHeldPayment, rejectHeldPayment };
export default {
    sendPayment,
    parseAmountPaise,
    approveHeldPayment,
    rejectHeldPayment
};
