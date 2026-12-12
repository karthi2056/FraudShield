
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    mobile: {
        type: String,
        trim: true,
        sparse: true,
        unique: true
    },
    role: {
        type: String,
        enum: ['admin', 'member', 'customer', 'employee', 'manager'],
        default: 'customer'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
