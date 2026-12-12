const upload = require('../middleware/upload');

const {
    uploadTaskAttachment
} = require('../controllers/taskAttachmentController');

const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const requireRole = require('../middleware/requireRole');
const aiRateLimit = require('../middleware/aiRateLimit');

router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);
router.post('/:id/attachment', upload.single('attachment'), uploadTaskAttachment);
router.post('/:id/summarize', aiRateLimit, taskController.summarizeTask);
module.exports = router;