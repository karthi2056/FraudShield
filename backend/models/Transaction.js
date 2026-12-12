
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    referenceId: {
        type: String,
        unique: true,
        sparse: true,
        index: true
    },
    senderAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BankAccount',
        index: true
    },
    recipientAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BankAccount',
        index: true
    },
    senderUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    recipientUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    amountPaise: {
        type: Number,
        min: 1
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },
    paymentType: {
        type: String,
        enum: ['UPI', 'QR', 'Receive', 'Refund', 'Transfer'],
        default: 'UPI'
    },
    riskScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    riskDecision: {
        type: String,
        enum: ['Approve', 'AdditionalReview', 'Hold', 'Block'],
        default: 'Approve'
    },
    idempotencyKey: {
        type: String,
        trim: true
    },
    completedAt: Date,
    reversedAt: Date,
    originalTransaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        default: null
    },
    customerName: {
        type: String,
        trim: true
    },
    amount: {
        type: Number,
        min: 1
    },
    location: {
        type: String,
        trim: true
    },
    transactionType: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['Safe', 'Fraud', 'Pending', 'Processing', 'Completed', 'Failed', 'On Hold', 'Rejected', 'Reversed'],
        default: 'Safe'
    }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
