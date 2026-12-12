import upload from "../middleware/upload.js";
import { uploadTaskAttachment } from "../controllers/taskAttachmentController.js";
import express from "express";
import taskController from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/requireRole.js";
import aiRateLimit from "../middleware/aiRateLimit.js";






const router = express.Router();





router.use(authMiddleware, requireRole('customer', 'member', 'admin'));

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);
router.post('/:id/attachment', upload.single('attachment'), uploadTaskAttachment);
router.post('/:id/summarize', aiRateLimit, taskController.summarizeTask);
export default router;