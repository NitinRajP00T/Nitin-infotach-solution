import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().min(1, 'id is required'),
});

export const createTripSchema = z.object({
  tripNumber: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  driverId: z.string().optional(),
  vehicleId: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

export const updateTripSchema = createTripSchema.extend({
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
});

export const assignDriverSchema = z.object({
  driverId: z.string().min(1, 'driverId is required'),
});

export const assignVehicleSchema = z.object({
  vehicleId: z.string().min(1, 'vehicleId is required'),
});

export const updateStatusSchema = z.object({
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']),
});
