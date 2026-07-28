import { z } from 'zod';

const telemetryPointSchema = z.object({
  vehicleId: z.string().min(1, 'vehicleId is required'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  speed: z.number().nonnegative().optional(),
  heading: z.number().min(0).max(360).optional(),
  altitude: z.number().optional(),
  timestamp: z.union([z.string(), z.date()]).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const createTelemetrySchema = telemetryPointSchema;

export const batchTelemetrySchema = z.object({
  entries: z.array(telemetryPointSchema).min(1, 'entries must not be empty'),
});

export const vehicleIdParamSchema = z.object({
  vehicleId: z.string().min(1, 'vehicleId is required'),
});

export const telemetryQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});
