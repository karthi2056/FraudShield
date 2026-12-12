import mongoose from "mongoose";



const activitySchema = new mongoose.Schema({
    actorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    actorName: {
        type: String,
        required: true
    },
    action: {
        type: String,
        required: true
    },
    summary: {
        type: String,
        required: true
    }
}, { timestamps: true });

activitySchema.index({ createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
