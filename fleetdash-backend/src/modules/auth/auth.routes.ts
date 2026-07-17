import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate } from '../../middleware/auth.middleware';
import validate from '../../middleware/validation.middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
} from './auth.validation';

const router = Router();

// ─────────────────────────────────────────────────────────────
// Public Routes  (No authentication required)
// ─────────────────────────────────────────────────────────────

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { firstName, lastName, email, password, phone?, role? }
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user and receive token pair
 * @access  Public
 * @body    { email, password }
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Rotate refresh token and get new access + refresh tokens
 * @access  Public (requires valid refresh token in body)
 * @body    { refreshToken }
 */
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request a password reset token (dev: returned in response, prod: emailed)
 * @access  Public
 * @body    { email }
 */
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password using a valid reset token
 * @access  Public (requires valid reset token)
 * @body    { token, newPassword }
 */
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);

// ─────────────────────────────────────────────────────────────
// Protected Routes  (Authentication required)
// ─────────────────────────────────────────────────────────────

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Revoke current user's refresh token (server-side logout)
 * @access  Protected
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route   GET /api/v1/auth/profile
 * @desc    Get authenticated user's profile
 * @access  Protected
 */
router.get('/profile', authenticate, authController.getProfile);

/**
 * @route   PUT /api/v1/auth/profile
 * @desc    Update authenticated user's profile
 * @access  Protected
 * @body    { firstName?, lastName?, phone?, avatar? }
 */
router.put('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);

/**
 * @route   PUT /api/v1/auth/change-password
 * @desc    Change authenticated user's password
 * @access  Protected
 * @body    { currentPassword, newPassword }
 */
router.put(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
