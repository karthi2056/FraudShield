import mongoose from "mongoose";

const beneficiarySchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'BankAccount',
        required: true
    },
    nickname: {
        type: String,
        trim: true,
        maxlength: 80,
        default: null
    }
}, { timestamps: true });

beneficiarySchema.index({ owner: 1, account: 1 }, { unique: true });

export default mongoose.model("Beneficiary", beneficiarySchema);
