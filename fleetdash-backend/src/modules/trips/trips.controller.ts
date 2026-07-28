import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { tripsService } from './trips.service';
import { CreateTripBody, UpdateTripBody, AssignDriverBody, AssignVehicleBody, UpdateTripStatusBody } from './trips.types';

export const tripsController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query as any;
    const result = await tripsService.listTrips({ page: Number(page), limit: Number(limit) });
    return sendSuccess(res, 'Trips listed', result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const trip = await tripsService.getTrip(id);
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip retrieved', { trip });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateTripBody;
    const trip = await tripsService.createTrip(body);
    return sendSuccess(res, 'Trip created', { trip }, 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = req.body as UpdateTripBody;
    const trip = await tripsService.updateTrip(id, body);
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip updated', { trip });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const trip = await tripsService.removeTrip(id);
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip deleted');
  }),

  start: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const trip = await tripsService.changeStatus(id, 'in_progress');
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip started', { trip });
  }),

  complete: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const trip = await tripsService.changeStatus(id, 'completed');
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip completed', { trip });
  }),

  cancel: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const trip = await tripsService.changeStatus(id, 'cancelled');
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Trip cancelled', { trip });
  }),

  assignDriver: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const { driverId } = req.body as AssignDriverBody;
    const trip = await tripsService.assignDriver(id, driverId || null);
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Driver assigned', { trip });
  }),

  assignVehicle: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const { vehicleId } = req.body as AssignVehicleBody;
    const trip = await tripsService.assignVehicle(id, vehicleId || null);
    if (!trip) return sendError(res, 'Trip not found', 404);
    return sendSuccess(res, 'Vehicle assigned', { trip });
  }),

  getTimeline: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const timeline = await tripsService.getTimeline(id);
    return sendSuccess(res, 'Timeline retrieved', { timeline });
  }),

  getRoute: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const route = await tripsService.getRoute(id);
    return sendSuccess(res, 'Route retrieved', { route });
  }),
};
