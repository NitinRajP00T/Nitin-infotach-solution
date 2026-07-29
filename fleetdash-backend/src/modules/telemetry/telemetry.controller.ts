import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { telemetryService } from './telemetry.service';
import { RawGpsPayload } from '../../workers/parser.worker';

export const telemetryController = {
  /**
   * POST /api/v1/telemetry
   * End-to-End Live Pipeline: Controller -> Worker Thread -> MongoDB Bucket -> Redis Publish -> Redis Sub -> Socket.io
   */
  create: asyncHandler(async (req: Request, res: Response) => {
    const payload = req.body as RawGpsPayload;
    const processed = await telemetryService.processAndRecordTelemetry(payload);
    return sendSuccess(res, 'Telemetry processed and recorded', { telemetry: processed }, 201);
  }),

  /**
   * POST /api/v1/telemetry/batch
   * Process multiple GPS telemetry payloads in batch
   */
  createBatch: asyncHandler(async (req: Request, res: Response) => {
    const { entries } = req.body as { entries: RawGpsPayload[] };
    if (!Array.isArray(entries)) {
      return sendError(res, 'entries array is required', 400);
    }
    const processedList = await telemetryService.processBatchTelemetry(entries);
    return sendSuccess(res, 'Batch telemetry processed', { telemetry: processedList }, 201);
  }),

  /**
   * GET /api/v1/telemetry
   */
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.query as any;
    const result = await telemetryService.listTelemetry({ page: Number(page), limit: Number(limit) });
    return sendSuccess(res, 'Telemetry listed', result);
  }),

  /**
   * GET /api/v1/telemetry/vehicle/:vehicleId
   */
  getByVehicle: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getVehicleTelemetry(vehicleId);
    return sendSuccess(res, 'Vehicle telemetry retrieved', { telemetry });
  }),

  /**
   * GET /api/v1/telemetry/vehicle/:vehicleId/latest
   */
  getLatest: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getLatestTelemetry(vehicleId);
    if (!telemetry) return sendError(res, 'No telemetry found for vehicle', 404);
    return sendSuccess(res, 'Latest telemetry retrieved', { telemetry });
  }),

  /**
   * GET /api/v1/telemetry/vehicle/:vehicleId/history
   */
  getHistory: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const telemetry = await telemetryService.getVehicleTelemetry(vehicleId, 1000);
    return sendSuccess(res, 'Telemetry history retrieved', { telemetry });
  }),

  /**
   * GET /api/v1/telemetry/vehicle/:vehicleId/speed
   */
  getSpeed: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const speed = await telemetryService.getVehicleSpeed(vehicleId);
    return sendSuccess(res, 'Vehicle speed retrieved', { vehicleId, speed });
  }),

  /**
   * GET /api/v1/telemetry/vehicle/:vehicleId/distance
   */
  getDistance: asyncHandler(async (req: Request, res: Response) => {
    const { vehicleId } = req.params as { vehicleId: string };
    const distance = await telemetryService.getVehicleDistance(vehicleId);
    return sendSuccess(res, 'Vehicle distance retrieved', { vehicleId, distance });
  }),
};
