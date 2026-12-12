import express from "express";
import { register, login, staffLogin, adminLogin, logout, getProfile } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateRegistration from "../middleware/validateRegistration.js";



const router = express.Router();






router.post('/register', validateRegistration, register);
router.post('/login', login);
router.post('/staff/login', staffLogin);
router.post('/admin/login', adminLogin);
router.post('/logout', logout);
router.get('/me', authMiddleware, getProfile);

export default router;
