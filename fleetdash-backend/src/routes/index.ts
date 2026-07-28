import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes';
import usersRouter from '../modules/users/users.routes';
import vehicleRouter from '../modules/vehicles/vehicles.routes';
import tripRouter from './trip.routes';
import telemetryRouter from '../modules/telemetry/telemetry.routes';

const router = Router();

/**
 * Central route registry.
 * All API routes are mounted here under their respective prefixes.
 * New modules are registered by importing and mounting their router.
 */

// Auth routes
router.use('/auth', authRouter);

// User management routes
router.use('/users', usersRouter);

// Future module routes can be registered here:
router.use('/vehicles', vehicleRouter);
router.use('/trips', tripRouter);
router.use('/telemetry', telemetryRouter);
// router.use('/drivers', driverRouter);
// router.use('/alerts', alertRouter);
// router.use('/analytics', analyticsRouter);

export default router;
