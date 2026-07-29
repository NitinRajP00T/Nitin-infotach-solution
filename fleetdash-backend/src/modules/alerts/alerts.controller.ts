import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { alertsService } from './alerts.service';
import { CreateAlertBody, ListAlertsQuery } from './alerts.types';

// ─────────────────────────────────────────────────────────────
// Alerts Controller
// ─────────────────────────────────────────────────────────────

export const alertsController = {
  /**
   * GET /api/v1/alerts
   * Returns a paginated, filterable list of alerts.
   * Query params: page, limit, status, type, severity, vehicle, driver
   */
  list: asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as ListAlertsQuery;
    const result = await alertsService.listAlerts(query);
    return sendSuccess(res, 'Alerts listed', result);
  }),

  /**
   * GET /api/v1/alerts/:id
   * Returns a single alert by its MongoDB ObjectId.
   */
  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const alert = await alertsService.getAlert(id);
    if (!alert) return sendError(res, 'Alert not found', 404);
    return sendSuccess(res, 'Alert retrieved', { alert });
  }),

  /**
   * POST /api/v1/alerts
   * Creates a new alert. Useful for system or manual alert generation.
   */
  create: asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateAlertBody;
    const alert = await alertsService.createAlert(body);
    return sendSuccess(res, 'Alert created', { alert }, 201);
  }),

  /**
   * PATCH /api/v1/alerts/:id/read
   * Marks an alert as read and stamps readAt timestamp.
   */
  markRead: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const alert = await alertsService.readAlert(id);
    if (!alert) return sendError(res, 'Alert not found', 404);
    return sendSuccess(res, 'Alert marked as read', { alert });
  }),

  /**
   * PATCH /api/v1/alerts/:id/resolve
   * Marks an alert as resolved, stamping resolvedAt and resolvedBy (current user).
   */
  resolve: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const resolvedById = req.user?.userId ?? '';
    const alert = await alertsService.resolveAlert(id, resolvedById);
    if (!alert) return sendError(res, 'Alert not found', 404);
    return sendSuccess(res, 'Alert resolved', { alert });
  }),

  /**
   * DELETE /api/v1/alerts/:id
   * Permanently removes an alert from the database.
   */
  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const alert = await alertsService.deleteAlert(id);
    if (!alert) return sendError(res, 'Alert not found', 404);
    return sendSuccess(res, 'Alert deleted');
  }),
};
