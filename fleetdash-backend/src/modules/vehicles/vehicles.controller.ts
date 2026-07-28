import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { vehiclesService } from './vehicles.service';
import { CreateVehicleBody, UpdateVehicleBody, AssignDriverBody, UpdateStatusBody } from './vehicles.types';

export const vehiclesController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query as any;
    const result = await vehiclesService.listVehicles({ page: Number(page), limit: Number(limit) });
    return sendSuccess(res, 'Vehicles listed', result);
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const v = await vehiclesService.getVehicle(id);
    if (!v) return sendError(res, 'Vehicle not found', 404);
    return sendSuccess(res, 'Vehicle retrieved', { vehicle: v });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateVehicleBody;
    const v = await vehiclesService.createVehicle(body);
    return sendSuccess(res, 'Vehicle created', { vehicle: v }, 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = req.body as UpdateVehicleBody;
    const v = await vehiclesService.updateVehicle(id, body);
    if (!v) return sendError(res, 'Vehicle not found', 404);
    return sendSuccess(res, 'Vehicle updated', { vehicle: v });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const v = await vehiclesService.removeVehicle(id);
    if (!v) return sendError(res, 'Vehicle not found', 404);
    return sendSuccess(res, 'Vehicle deleted');
  }),

  patchStatus: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = req.body as UpdateStatusBody;
    const v = await vehiclesService.changeStatus(id, body.status);
    if (!v) return sendError(res, 'Vehicle not found', 404);
    return sendSuccess(res, 'Status updated', { vehicle: v });
  }),

  assignDriver: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = req.body as AssignDriverBody;
    const v = await vehiclesService.assignDriver(id, body.driverId || null);
    if (!v) return sendError(res, 'Vehicle not found', 404);
    return sendSuccess(res, 'Driver assigned', { vehicle: v });
  }),

  getLocation: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const loc = await vehiclesService.getLocation(id);
    if (!loc) return sendError(res, 'Location not found', 404);
    return sendSuccess(res, 'Location retrieved', { location: loc });
  }),

  getHistory: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const { limit } = req.query as any;
    const history = await vehiclesService.getHistory(id, { limit: Number(limit) || 100 });
    return sendSuccess(res, 'History retrieved', { history });
  }),
};
