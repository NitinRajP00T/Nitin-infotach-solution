import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { telemetryService } from './telemetry.service';
import { TelemetryPayload } from './telemetry.types';

export const telemetryController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const payload = req.body as TelemetryPayload;
    const entry = await telemetryService.createTelemetry(payload);
    return sendSuccess(res, 'Telemetry recorded', { telemetry: entry }, 201);
  }),

  createBatch: asyncHandler(async (req: Request, res: Response) => {
    const { entries } = req.body as { entries: TelemetryPayload[] };
    const created = await telemetryService.createTelemetryBatch(entries);
    return sendSuccess(res, 'Telemetry batch recorded', { telemetry: created }, 201);
  }),

  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query as any;
    const result = await telemetryService.listTelemetry({ page: Number(page), limit: Number(limit) });
    return sendSuccess(res, 'Telemetry listed', result);
  }),

  getByVehicle: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getVehicleTelemetry(vehicleId);
    return sendSuccess(res, 'Vehicle telemetry retrieved', { telemetry });
  }),

  getLatest: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getLatestTelemetry(vehicleId);
    if (!telemetry) return sendError(res, 'No telemetry found for vehicle', 404);
    return sendSuccess(res, 'Latest telemetry retrieved', { telemetry });
  }),

  getHistory: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getVehicleTelemetry(vehicleId, 1000);
    return sendSuccess(res, 'Telemetry history retrieved', { telemetry });
  }),

  getSpeed: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const speed = await telemetryService.getVehicleSpeed(vehicleId);
    return sendSuccess(res, 'Vehicle speed retrieved', { vehicleId, speed });
  }),

  getDistance: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const distance = await telemetryService.getVehicleDistance(vehicleId);
    return sendSuccess(res, 'Vehicle distance retrieved', { vehicleId, distance });
  }),
};
