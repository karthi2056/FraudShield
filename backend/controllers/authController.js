import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import logger from "../config/logger.js";
import { createAccountForUser } from "../services/bankAccountService.js";








const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000
};

const register = async (req, res, next) => {
    try {
        const { name, email, password, mobile } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const existingMobile = await User.findOne({ mobile });
        if (existingMobile) {
            return res.status(409).json({
                success: false,
                message: 'Mobile number already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            mobile,
            role: 'customer'
        });
        let account;
        try {
            account = await createAccountForUser(user);
        } catch (error) {
            await User.findByIdAndDelete(user._id);
            throw error;
        }
        logger.info('auth.user_registered', { actorId: user._id.toString() });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            account: {
                accountNumber: account.accountNumber,
                accountType: account.accountType,
                ifsc: account.ifsc,
                balancePaise: account.balancePaise,
                status: account.status,
                upiId: account.upiId
            }
        });
    } catch (error) {
        next(error);
    }
};

const authenticate = async (req, res, next, allowedRoles) => {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const { email, password } = body;

        if (
            typeof email !== 'string'
            || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            || typeof password !== 'string'
            || !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || user.isActive === false || !allowedRoles.includes(user.role)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        logger.info('auth.user_logged_in', { actorId: user._id.toString() });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
        );

        res.cookie('token', token, cookieOptions);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

const login = (req, res, next) => authenticate(req, res, next, ['customer', 'member']);

const staffLogin = (req, res, next) => (
    authenticate(req, res, next, ['employee', 'manager'])
);

const adminLogin = (req, res, next) => authenticate(req, res, next, ['admin']);

const logout = (req, res) => {
    logger.info('auth.user_logged_out');
    const { maxAge, ...clearOptions } = cookieOptions;
    res.clearCookie('token', clearOptions);

    res.status(200).json({
        success: true,
        message: 'Logout successful'
    });
};

const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            user: {
                ...user.toObject(),
                role: user.role || 'customer'
            }
        });
    } catch (error) {
        next(error);
    }
};

export { register, login, staffLogin, adminLogin, logout, getProfile };
export default {
    register,
    login,
    staffLogin,
    adminLogin,
    logout,
    getProfile
};
