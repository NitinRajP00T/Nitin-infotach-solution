import bcrypt from 'bcrypt';
import { authRepository } from './auth.repository';
import {
  signAccessToken,
  signRefreshToken,
  signResetToken,
  verifyRefreshToken,
  verifyResetToken,
} from '../../utils/jwt';
import { AppError } from '../../middleware/error.middleware';
import {
  RegisterInput,
  LoginInput,
  AuthResponse,
  AuthTokenPair,
  SafeUser,
  UpdateProfileInput,
  ChangePasswordInput,
} from './auth.types';
import { IUser } from '../../database/models/User.model';

const BCRYPT_SALT_ROUNDS = 12;

// ─────────────────────────────────────────────────────────────
// Helper — map IUser to SafeUser (strip sensitive fields)
// ─────────────────────────────────────────────────────────────

const toSafeUser = (user: IUser): SafeUser => ({
  _id: (user._id as string).toString(),
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  role: user.role,
  isActive: user.isActive,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// ─────────────────────────────────────────────────────────────
// Helper — generate access + refresh token pair
// ─────────────────────────────────────────────────────────────

const generateTokenPair = async (user: IUser): Promise<AuthTokenPair> => {
  const userId = (user._id as string).toString();

  const accessToken = signAccessToken({
    userId,
    role: user.role,
    email: user.email,
  });

  const refreshToken = signRefreshToken({ userId });

  // Persist the refresh token to enable rotation and logout invalidation
  await authRepository.saveRefreshToken(userId, refreshToken);

  return { accessToken, refreshToken };
};

// ─────────────────────────────────────────────────────────────
// Auth Service
// ─────────────────────────────────────────────────────────────

export class AuthService {
  // ─────────────────────────────────────
  // POST /api/v1/auth/register
  // ─────────────────────────────────────

  async register(input: RegisterInput): Promise<AuthResponse> {
    // 1. Check for duplicate email
    const exists = await authRepository.existsByEmail(input.email);
    if (exists) {
      throw new AppError('An account with this email already exists', 409);
    }

    // 2. Create user (password hashing is handled by the pre-save hook)
    const user = await authRepository.createUser(input);

    // 3. Generate token pair
    const tokens = await generateTokenPair(user);

    return { user: toSafeUser(user), tokens };
  }

  // ─────────────────────────────────────
  // POST /api/v1/auth/login
  // ─────────────────────────────────────

  async login(input: LoginInput): Promise<AuthResponse> {
    // 1. Find user with password explicitly selected
    const user = await authRepository.findByEmailWithPassword(input.email);
    if (!user) {
      // Use a generic message to prevent user enumeration
      throw new AppError('Invalid email or password', 401);
    }

    // 2. Check account is active
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Please contact support.', 403);
    }

    // 3. Compare password against stored hash
    const isPasswordValid = await user.comparePassword(input.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // 4. Generate new token pair
    const tokens = await generateTokenPair(user);

    return { user: toSafeUser(user), tokens };
  }

  // ─────────────────────────────────────
  // POST /api/v1/auth/refresh-token
  // ─────────────────────────────────────

  async refreshToken(incomingRefreshToken: string): Promise<AuthTokenPair> {
    // 1. Verify JWT signature and expiry
    let decoded;
    try {
      decoded = verifyRefreshToken(incomingRefreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // 2. Find user and check stored token matches (prevents token reuse after logout)
    const user = await authRepository.findByIdWithRefreshToken(decoded.userId);
    if (!user || user.refreshToken !== incomingRefreshToken) {
      throw new AppError('Refresh token is invalid or has been revoked', 401);
    }

    // 3. Check account is still active
    if (!user.isActive) {
      throw new AppError('Account has been deactivated', 403);
    }

    // 4. Issue new token pair (refresh token rotation)
    return generateTokenPair(user);
  }

  // ─────────────────────────────────────
  // POST /api/v1/auth/logout
  // ─────────────────────────────────────

  async logout(userId: string): Promise<void> {
    // Invalidate the stored refresh token so it cannot be reused
    await authRepository.clearRefreshToken(userId);
  }

  // ─────────────────────────────────────
  // POST /api/v1/auth/forgot-password
  // ─────────────────────────────────────

  async forgotPassword(email: string): Promise<{ resetToken: string }> {
    // 1. Find user (don't reveal if email exists or not in the response)
    const user = await authRepository.findByEmail(email);

    // NOTE: We return a generic message even if user is not found
    // to prevent email enumeration attacks. Token is only generated
    // and returned when user exists.
    if (!user) {
      // In production: return same success message as below
      // For dev convenience: throw so you know the email doesn't exist
      throw new AppError('No account found with this email address', 404);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated. Please contact support.', 403);
    }

    // 2. Generate a signed reset token (valid for 1 hour)
    const userId = (user._id as string).toString();
    const resetToken = signResetToken({ userId, purpose: 'password-reset' });

    // 3. Store the token with expiry on the user document
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await authRepository.savePasswordResetToken(userId, resetToken, expiresAt);

    // 4. In production: send email with reset link
    // await emailService.sendPasswordResetEmail(user.email, resetToken);

    // Development: return token directly in response for easy testing
    console.log(`🔑  Password reset token for ${email}: ${resetToken}`);
    return { resetToken };
  }

  // ─────────────────────────────────────
  // POST /api/v1/auth/reset-password
  // ─────────────────────────────────────

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // 1. Verify the reset token JWT
    let decoded;
    try {
      decoded = verifyResetToken(token);
    } catch {
      throw new AppError('Invalid or expired reset token', 400);
    }

    if (decoded.purpose !== 'password-reset') {
      throw new AppError('Invalid reset token', 400);
    }

    // 2. Find user with matching token and check it hasn't expired
    const user = await authRepository.findByResetToken(token);
    if (!user) {
      throw new AppError('Reset token is invalid or has expired', 400);
    }

    // 3. Hash the new password and update
    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    const userId = (user._id as string).toString();
    await authRepository.updatePassword(userId, hashedPassword);
  }

  // ─────────────────────────────────────
  // GET /api/v1/auth/profile
  // ─────────────────────────────────────

  async getProfile(userId: string): Promise<SafeUser> {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return toSafeUser(user);
  }

  // ─────────────────────────────────────
  // PUT /api/v1/auth/profile
  // ─────────────────────────────────────

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<SafeUser> {
    const user = await authRepository.updateProfile(userId, input);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return toSafeUser(user);
  }

  // ─────────────────────────────────────
  // PUT /api/v1/auth/change-password
  // ─────────────────────────────────────

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    // 1. Fetch user with password included
    const user = await authRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // 2. Verify the current password
    const isCurrentPasswordValid = await user.comparePassword(input.currentPassword);
    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    // 3. Hash the new password and update (also invalidates refresh tokens)
    const hashedNewPassword = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);
    await authRepository.updatePassword(userId, hashedNewPassword);
  }
}

// Export singleton instance
export const authService = new AuthService();
