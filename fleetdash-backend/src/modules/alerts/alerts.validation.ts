import { z } from 'zod';

// ─────────────────────────────────────────────────────────────
// Reusable building blocks
// ─────────────────────────────────────────────────────────────

export const idParamSchema = z.object({
  id: z.string().min(1, 'id is required'),
});

const alertTypeEnum = z.enum([
  'speeding',
  'geofence_breach',
  'harsh_braking',
  'harsh_acceleration',
  'idle_timeout',
  'low_fuel',
  'maintenance_due',
  'engine_fault',
  'panic',
  'custom',
]);

const alertSeverityEnum = z.enum(['low', 'medium', 'high', 'critical']);

// ─────────────────────────────────────────────────────────────
// POST /api/v1/alerts
// ─────────────────────────────────────────────────────────────

export const createAlertSchema = z.object({
  type: alertTypeEnum,
  severity: alertSeverityEnum.optional(),
  title: z.string().min(1, 'title is required').max(200),
  message: z.string().min(1, 'message is required').max(1000),
  vehicle: z.string().optional(),
  driver: z.string().optional(),
  trip: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

// ─────────────────────────────────────────────────────────────
// GET /api/v1/alerts  – query params
// ─────────────────────────────────────────────────────────────

export const listAlertsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : 1)),
  limit: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : 20)),
  status: z.enum(['active', 'read', 'resolved']).optional(),
  type: alertTypeEnum.optional(),
  severity: alertSeverityEnum.optional(),
  vehicle: z.string().optional(),
  driver: z.string().optional(),
});
