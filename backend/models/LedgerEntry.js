const mongoose = require('mongoose');

const ledgerEntrySchema = new mongoose.Schema({
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true,
        index: true
    },
    referenceId: {
        type: String,
        required: true,
        index: true
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BankAccount',
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    direction: {
        type: String,
        enum: ['Debit', 'Credit', 'RefundDebit', 'RefundCredit'],
        required: true
    },
    amountPaise: {
        type: Number,
        required: true,
        min: 1
    },
    balanceBeforePaise: {
        type: Number,
        required: true,
        min: 0
    },
    balanceAfterPaise: {
        type: Number,
        required: true,
        min: 0
    }
}, { timestamps: true });

ledgerEntrySchema.index({ transaction: 1, direction: 1 }, { unique: true });

module.exports = mongoose.model('LedgerEntry', ledgerEntrySchema);
