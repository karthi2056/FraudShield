import mongoose from "mongoose";



const chatMessageSchema = new mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    authorName: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true,
        maxlength: 1000
    }
}, { timestamps: true });

chatMessageSchema.index({ createdAt: -1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
