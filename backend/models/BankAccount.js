const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },
    accountNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    accountType: {
        type: String,
        enum: ['Savings', 'Checking'],
        default: 'Savings'
    },
    ifsc: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    balancePaise: {
        type: Number,
        required: true,
        min: 0,
        default: 1000000
    },
    status: {
        type: String,
        enum: ['Active', 'Frozen', 'Closed'],
        default: 'Active'
    },
    upiId: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    }
}, { timestamps: true });

bankAccountSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('BankAccount', bankAccountSchema);
