const validateRegistration = (req, res, next) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const { name, email, mobile, password, confirmPassword } = body;

    if (
        typeof name !== 'string'
        || !name.trim()
        || typeof email !== 'string'
        || !email.trim()
        || typeof mobile !== 'string'
        || !mobile.trim()
        || typeof password !== 'string'
        || !password
        || typeof confirmPassword !== 'string'
        || !confirmPassword
    ) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid email address'
        });
    }

    const normalizedMobile = mobile.replace(/[\s-]/g, '');
    if (!/^\+?[0-9]{10,15}$/.test(normalizedMobile)) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid mobile number'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'Password must contain at least 6 characters'
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            success: false,
            message: 'Passwords do not match'
        });
    }

    req.body = {
        name: name.trim(),
        email: normalizedEmail,
        mobile: normalizedMobile,
        password
    };

    return next();
};

module.exports = validateRegistration;
