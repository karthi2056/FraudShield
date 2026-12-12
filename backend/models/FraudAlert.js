const mongoose = require('mongoose');

const fraudAlertSchema = new mongoose.Schema({
    alertId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true,
        index: true
    },
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    riskScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    riskLevel: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        required: true
    },
    triggeredRules: [{
        type: String,
        trim: true
    }],
    explanation: {
        type: String,
        trim: true,
        maxlength: 2000,
        required: true
    },
    status: {
        type: String,
        enum: ['New', 'Under Review', 'Approved', 'Rejected', 'Resolved'],
        default: 'New'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewRemarks: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ''
    },
    reviewedAt: Date
}, { timestamps: true });

fraudAlertSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('FraudAlert', fraudAlertSchema);
