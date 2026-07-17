import User, { IUser } from '../../database/models/User.model';
import { RegisterInput, UpdateProfileInput } from './auth.types';

/**
 * Data access layer for the User collection.
 * All database queries are isolated here — services call this, not Mongoose directly.
 */
export class AuthRepository {
  /**
   * Find a user by their email address.
   * Password is excluded by default (select: false on schema).
   */
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() });
  }

  /**
   * Find a user by their email address, explicitly including the password field.
   * Used only for login/password-change flows.
   */
  async findByEmailWithPassword(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase() }).select('+password');
  }

  /**
   * Find a user by their MongoDB ObjectId.
   */
  async findById(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }

  /**
   * Find a user by their ObjectId, including the password field.
   */
  async findByIdWithPassword(userId: string): Promise<IUser | null> {
    return User.findById(userId).select('+password');
  }

  /**
   * Find a user by their ObjectId, including the refresh token field.
   */
  async findByIdWithRefreshToken(userId: string): Promise<IUser | null> {
    return User.findById(userId).select('+refreshToken');
  }

  /**
   * Create and persist a new user document.
   */
  async createUser(data: RegisterInput): Promise<IUser> {
    const user = new User(data);
    return user.save();
  }

  /**
   * Save the hashed refresh token against the user for token rotation/invalidation.
   */
  async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { refreshToken });
  }

  /**
   * Revoke the stored refresh token (logout / invalidation).
   */
  async clearRefreshToken(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { refreshToken: null });
  }

  /**
   * Store a password-reset token and its expiry on the user document.
   */
  async savePasswordResetToken(
    userId: string,
    token: string,
    expiresAt: Date
  ): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      passwordResetToken: token,
      passwordResetExpires: expiresAt,
    });
  }

  /**
   * Find a user by their password reset token (includes hidden fields).
   */
  async findByResetToken(token: string): Promise<IUser | null> {
    return User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() }, // Token must not be expired
    }).select('+passwordResetToken +passwordResetExpires +password');
  }

  /**
   * Update the user's password and clear the reset token fields atomically.
   */
  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
      passwordResetToken: undefined,
      passwordResetExpires: undefined,
      // Invalidate all existing refresh tokens on password change
      refreshToken: undefined,
    });
  }

  /**
   * Update updatable profile fields.
   */
  async updateProfile(
    userId: string,
    data: UpdateProfileInput
  ): Promise<IUser | null> {
    return User.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  /**
   * Check whether a user with the given email already exists.
   */
  async existsByEmail(email: string): Promise<boolean> {
    const count = await User.countDocuments({ email: email.toLowerCase() });
    return count > 0;
  }
}

// Export singleton instance
export const authRepository = new AuthRepository();
