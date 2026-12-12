const mongoose = require('mongoose');
const Activity = require('../models/Activity');
const logger = require('../config/logger');

const WORKSPACE_ROOM = 'workspace:default';

const recordWorkspaceActivity = async (req, action, summary) => {
    const activity = {
        _id: new mongoose.Types.ObjectId(),
        actorId: req.user.id,
        actorName: req.user.name,
        action,
        summary,
        createdAt: new Date()
    };

    logger.info('workspace.activity', {
        activityId: activity._id.toString(),
        actorId: activity.actorId,
        action
    });

    try {
        await Activity.create(activity);
    } catch (error) {
        logger.error('workspace.activity.persistence_failed', {
            activityId: activity._id.toString(),
            actorId: activity.actorId,
            action,
            error: error.message
        });
    }

    const io = req.app.get('io');
    if (io) {
        io.to(WORKSPACE_ROOM).emit('workspace:activity', activity);
    }
};

module.exports = {
    WORKSPACE_ROOM,
    recordWorkspaceActivity
};
