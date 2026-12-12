import Task from "../models/Task.js";
import cloudinary from "../config/cloudinary.js";





const uploadTaskAttachment = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please select an image'
            });
        }

        const filter = { _id: req.params.id };

        if (req.user.role !== 'admin') {
            filter.createdBy = req.user.id;
        }

        const task = await Task.findOne(filter);

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'FraudShield/task-attachments',
                    resource_type: 'image'
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        if (!uploadResult.secure_url.startsWith('https://')) {
            return res.status(500).json({
                message: 'Secure image URL was not returned'
            });
        }

        task.attachmentUrl = uploadResult.secure_url;
        await task.save();

        res.status(200).json({
            message: 'Task attachment uploaded successfully',
            attachmentUrl: task.attachmentUrl,
            task
        });
    } catch (error) {
        next(error);
    }
};

export { uploadTaskAttachment };
export default { uploadTaskAttachment };
