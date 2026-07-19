import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().min(1, 'id is required'),
});

export const createVehicleSchema = z.object({
  vin: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.number().int().positive().optional(),
  licensePlate: z.string().optional(),
});

export const updateVehicleSchema = createVehicleSchema.extend({
  status: z.enum(['active', 'inactive', 'maintenance']).optional(),
});

export const assignDriverSchema = z.object({
  driverId: z.string().min(1, 'driverId is required'),
});

export const updateStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'maintenance']),
});
