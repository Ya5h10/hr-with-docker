import { Router } from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  updateProfile
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Register
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').notEmpty().withMessage('Name is required'),
    body('consultancyName').optional().isString().withMessage('Consultancy name must be a string'),
    body('consultancy_name').optional().isString().withMessage('Consultancy name must be a string')
  ],
  register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  login
);

// Refresh token
router.post('/refresh', refreshToken);

// Logout
router.post('/logout', authenticate, logout);

// Get profile (support both /me and /profile for compatibility)
router.get('/me', authenticate, getProfile);
router.get('/profile', authenticate, getProfile);

// Update profile (support both /me and /profile for compatibility)
router.put('/me', authenticate, updateProfile);
router.put('/profile', authenticate, updateProfile);

export default router;

