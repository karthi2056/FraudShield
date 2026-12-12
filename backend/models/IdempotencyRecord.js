const mongoose = require('mongoose');

const idempotencyRecordSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    key: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        default: null
    },
    status: {
        type: String,
        enum: ['Processing', 'Completed', 'Failed', 'On Hold', 'Rejected'],
        default: 'Processing'
    }
}, { timestamps: true });

idempotencyRecordSchema.index({ user: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('IdempotencyRecord', idempotencyRecordSchema);
