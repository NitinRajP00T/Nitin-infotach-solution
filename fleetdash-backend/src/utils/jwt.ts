import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface AccessTokenPayload {
  userId: string;
  role: string;
  email: string;
}

export interface RefreshTokenPayload {
  userId: string;
}

export interface ResetTokenPayload {
  userId: string;
  purpose: 'password-reset';
}

// ─────────────────────────────────────────────────────────────
// Token Signing
// ─────────────────────────────────────────────────────────────

/**
 * Signs a short-lived JWT access token.
 */
export const signAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as SignOptions);
};

/**
 * Signs a long-lived JWT refresh token.
 */
export const signRefreshToken = (payload: RefreshTokenPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as SignOptions);
};

/**
 * Signs a short-lived JWT token for password reset (1 hour).
 */
export const signResetToken = (payload: ResetTokenPayload): string => {
  return jwt.sign(payload, env.JWT_RESET_SECRET, {
    expiresIn: env.JWT_RESET_EXPIRES_IN,
  } as SignOptions);
};

// ─────────────────────────────────────────────────────────────
// Token Verification
// ─────────────────────────────────────────────────────────────

/**
 * Verifies a JWT access token. Returns decoded payload or throws.
 */
export const verifyAccessToken = (token: string): AccessTokenPayload & JwtPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload & JwtPayload;
};

/**
 * Verifies a JWT refresh token. Returns decoded payload or throws.
 */
export const verifyRefreshToken = (token: string): RefreshTokenPayload & JwtPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload & JwtPayload;
};

/**
 * Verifies a JWT password reset token. Returns decoded payload or throws.
 */
export const verifyResetToken = (token: string): ResetTokenPayload & JwtPayload => {
  return jwt.verify(token, env.JWT_RESET_SECRET) as ResetTokenPayload & JwtPayload;
};
