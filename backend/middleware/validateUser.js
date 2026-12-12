const allowedFields = ['name', 'email', 'role', 'password', 'isActive'];

const validateUser = (req, res, next) => {
    const cleanData = {};

    const fields = req.method === 'POST'
        ? allowedFields
        : allowedFields.filter((field) => field !== 'password');

    for (const field of fields) {
        if (field === 'isActive') {
            continue;
        }

        if (req.body[field] !== undefined) {
            if (typeof req.body[field] !== 'string') {
                return res.status(400).json({
                    message: `${field} must be a string`
                });
            }

            cleanData[field] = field === 'password'
                ? req.body[field]
                : req.body[field].trim();
        }
    }

    if (req.method === 'POST') {
        if (!cleanData.name || !cleanData.email || !cleanData.password) {
            return res.status(400).json({
                message: 'Name, email, and password are required'
            });
        }

        if (cleanData.password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }
    }

    if (cleanData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanData.email)) {
        return res.status(400).json({
            message: 'Invalid email'
        });
    }

    if (cleanData.role && !['admin', 'member', 'customer', 'employee', 'manager'].includes(cleanData.role)) {
        return res.status(400).json({
            message: 'Invalid role'
        });
    }

    if (req.body.isActive !== undefined) {
        if (typeof req.body.isActive !== 'boolean') {
            return res.status(400).json({
                message: 'isActive must be a boolean'
            });
        }
        cleanData.isActive = req.body.isActive;
    }

    req.body = cleanData;
    next();
};

module.exports = validateUser;