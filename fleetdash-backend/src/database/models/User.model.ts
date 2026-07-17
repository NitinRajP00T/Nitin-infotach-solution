import mongoose, { Document, Model, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

// ─────────────────────────────────────────────────────────────
// Enums & Constants
// ─────────────────────────────────────────────────────────────

export type UserRole =
  | 'Super Admin'
  | 'Company Admin'
  | 'Fleet Manager'
  | 'Operations Manager'
  | 'Dispatcher'
  | 'Analyst';

const USER_ROLES: UserRole[] = [
  'Super Admin',
  'Company Admin',
  'Fleet Manager',
  'Operations Manager',
  'Dispatcher',
  'Analyst',
];

const BCRYPT_SALT_ROUNDS = 12;

// ─────────────────────────────────────────────────────────────
// Interface - Document Shape
// ─────────────────────────────────────────────────────────────

export interface IUser extends Document {
  // Identity
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;

  // Access Control
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;

  // Password Reset
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  // Refresh Token Storage (invalidation on logout)
  refreshToken?: string;

  // Timestamps (auto-managed)
  createdAt: Date;
  updatedAt: Date;

  // Instance Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  getFullName(): string;
  toSafeObject(): Omit<IUser, 'password' | 'refreshToken' | 'passwordResetToken' | 'passwordResetExpires'>;
}

// ─────────────────────────────────────────────────────────────
// Schema Definition
// ─────────────────────────────────────────────────────────────

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },

    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Exclude from query results by default
    },

    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-()]{7,15}$/, 'Please enter a valid phone number'],
    },

    avatar: {
      type: String,
      default: null,
    },

    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: `Role must be one of: ${USER_ROLES.join(', ')}`,
      },
      default: 'Fleet Manager',
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// ─────────────────────────────────────────────────────────────
// Pre-Save Hook — Password Hashing
// ─────────────────────────────────────────────────────────────

userSchema.pre<IUser>('save', async function (next) {
  // Only re-hash if the password field was modified
  if (!this.isModified('password')) return next();

  try {
    this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// ─────────────────────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────────────────────

/**
 * Compares a plaintext password against the stored bcrypt hash.
 */
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Returns the user's full name.
 */
userSchema.methods.getFullName = function (): string {
  return `${this.firstName} ${this.lastName}`;
};

/**
 * Returns a safe user object with sensitive fields removed.
 */
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

// ─────────────────────────────────────────────────────────────
// Model Export
// ─────────────────────────────────────────────────────────────

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);

export default User;
