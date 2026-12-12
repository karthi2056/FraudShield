const allowedFields = ['title', 'description', 'status', 'priority', 'assignedTo'];

const validateTask = (req, res, next) => {
    const cleanData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            if (typeof req.body[field] !== 'string') {
                return res.status(400).json({
                    message: `${field} must be a string`
                });
            }

            cleanData[field] = req.body[field].trim();
        }
    }

    if (req.method === 'POST' && !cleanData.title) {
        return res.status(400).json({
            message: 'Title is required'
        });
    }

    req.body = cleanData;
    next();
};

module.exports = validateTask;