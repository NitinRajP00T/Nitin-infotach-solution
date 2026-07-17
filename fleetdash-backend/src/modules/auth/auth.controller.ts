import { Request, Response } from 'express';
import { authService } from './auth.service';
import { sendSuccess } from '../../utils/response';
import asyncHandler from '../../utils/asyncHandler';
import {
  RegisterBody,
  LoginBody,
  RefreshTokenBody,
  ForgotPasswordBody,
  ResetPasswordBody,
  ChangePasswordBody,
  UpdateProfileBody,
} from './auth.validation';

/**
 * Auth Controller — thin HTTP layer.
 * Delegates all business logic to AuthService and only handles:
 *   - Extracting request inputs
 *   - Sending standardized HTTP responses
 */
export const authController = {
  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/register
  // ─────────────────────────────────────────────────────────────

  /**
   * Register a new user account.
   * Returns 201 with user data and access/refresh token pair.
   */
  register: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as RegisterBody;
    const result = await authService.register(body);

    return sendSuccess(
      res,
      'Account registered successfully',
      result,
      201
    );
  }),

  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/login
  // ─────────────────────────────────────────────────────────────

  /**
   * Authenticate an existing user.
   * Returns 200 with user data and access/refresh token pair.
   */
  login: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as LoginBody;
    const result = await authService.login(body);

    return sendSuccess(res, 'Login successful', result);
  }),

  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/refresh-token
  // ─────────────────────────────────────────────────────────────

  /**
   * Rotate a refresh token and issue a new access+refresh pair.
   * Implements refresh token rotation for security.
   */
  refreshToken: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body as RefreshTokenBody;
    const tokens = await authService.refreshToken(refreshToken);

    return sendSuccess(res, 'Tokens refreshed successfully', { tokens });
  }),

  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/logout
  // ─────────────────────────────────────────────────────────────

  /**
   * Revoke the current user's refresh token (server-side logout).
   * The client must discard the access token on their end.
   */
  logout: asyncHandler(async (req: Request, res: Response) => {
    // req.user is populated by the authenticate middleware
    const userId = req.user!.userId;
    await authService.logout(userId);

    return sendSuccess(res, 'Logged out successfully');
  }),

  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/forgot-password
  // ─────────────────────────────────────────────────────────────

  /**
   * Request a password reset token.
   * In production this would send an email — for development it returns
   * the token directly in the JSON response.
   */
  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body as ForgotPasswordBody;
    const result = await authService.forgotPassword(email);

    return sendSuccess(
      res,
      'Password reset instructions have been sent. Check the resetToken field (dev only).',
      result
    );
  }),

  // ─────────────────────────────────────────────────────────────
  // POST /api/v1/auth/reset-password
  // ─────────────────────────────────────────────────────────────

  /**
   * Reset password using a valid reset token.
   * Invalidates all existing sessions after a successful reset.
   */
  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const { token, newPassword } = req.body as ResetPasswordBody;
    await authService.resetPassword(token, newPassword);

    return sendSuccess(
      res,
      'Password has been reset successfully. Please login with your new password.'
    );
  }),

  // ─────────────────────────────────────────────────────────────
  // GET /api/v1/auth/profile
  // ─────────────────────────────────────────────────────────────

  /**
   * Retrieve the authenticated user's profile.
   */
  getProfile: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const user = await authService.getProfile(userId);

    return sendSuccess(res, 'Profile retrieved successfully', { user });
  }),

  // ─────────────────────────────────────────────────────────────
  // PUT /api/v1/auth/profile
  // ─────────────────────────────────────────────────────────────

  /**
   * Update the authenticated user's profile (firstName, lastName, phone, avatar).
   */
  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const body = req.body as UpdateProfileBody;
    const user = await authService.updateProfile(userId, body);

    return sendSuccess(res, 'Profile updated successfully', { user });
  }),

  // ─────────────────────────────────────────────────────────────
  // PUT /api/v1/auth/change-password
  // ─────────────────────────────────────────────────────────────

  /**
   * Change the authenticated user's password.
   * Requires the current password for verification.
   * Invalidates all existing sessions after success.
   */
  changePassword: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const body = req.body as ChangePasswordBody;
    await authService.changePassword(userId, body);

    return sendSuccess(
      res,
      'Password changed successfully. Please login again with your new password.'
    );
  }),
};
