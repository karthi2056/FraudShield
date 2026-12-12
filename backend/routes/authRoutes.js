
const express = require('express');
const router = express.Router();

const {
    register,
    login,
    staffLogin,
    adminLogin,
    logout,
    getProfile
} = require('../controllers/authController');

const authMiddleware = require('../middleware/authMiddleware');
const validateRegistration = require('../middleware/validateRegistration');

router.post('/register', validateRegistration, register);
router.post('/login', login);
router.post('/staff/login', staffLogin);
router.post('/admin/login', adminLogin);
router.post('/logout', logout);
router.get('/me', authMiddleware, getProfile);

module.exports = router;
