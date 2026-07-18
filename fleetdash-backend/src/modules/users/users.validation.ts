import { z } from 'zod';

const roles = [
  'Super Admin',
  'Company Admin',
  'Fleet Manager',
  'Operations Manager',
  'Dispatcher',
  'Analyst',
] as const;

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password cannot exceed 100 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  );

const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .toLowerCase()
  .trim();

export const createUserSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .trim(),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters')
    .trim(),
  email: emailSchema,
  password: passwordSchema,
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]{7,15}$/, 'Please enter a valid phone number')
    .optional(),
  role: z.enum(roles).optional(),
  isActive: z.boolean().optional(),
});

export const updateUserSchema = z
  .object({
    firstName: z
      .string()
      .min(2, 'First name must be at least 2 characters')
      .max(50, 'First name cannot exceed 50 characters')
      .trim()
      .optional(),
    lastName: z
      .string()
      .min(2, 'Last name must be at least 2 characters')
      .max(50, 'Last name cannot exceed 50 characters')
      .trim()
      .optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
    phone: z
      .string()
      .regex(/^\+?[\d\s\-()]{7,15}$/, 'Please enter a valid phone number')
      .optional(),
    role: z.enum(roles).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field must be provided for update',
  });

export const userIdParamSchema = z.object({
  id: z.string().min(1, 'User id is required'),
});

export type CreateUserBody = z.infer<typeof createUserSchema>;
export type UpdateUserBody = z.infer<typeof updateUserSchema>;
export type UserIdParam = z.infer<typeof userIdParamSchema>;
