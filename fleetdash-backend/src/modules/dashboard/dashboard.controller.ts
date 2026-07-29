import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { dashboardService } from './dashboard.service';

// ─────────────────────────────────────────────────────────────
// Dashboard Controller
// ─────────────────────────────────────────────────────────────

export const dashboardController = {
  /**
   * GET /api/v1/dashboard
   * Returns the full dashboard overview in a single request:
   * KPIs + recent alerts + recent trips + live summary.
   */
  overview: asyncHandler(async (_req: Request, res: Response) => {
    const data = await dashboardService.getOverview();
    return sendSuccess(res, 'Dashboard overview retrieved', data);
  }),

  /**
   * GET /api/v1/dashboard/kpis
   * Lightweight KPI card data: vehicle/trip/alert counts.
   */
  kpis: asyncHandler(async (_req: Request, res: Response) => {
    const data = await dashboardService.getKpis();
    return sendSuccess(res, 'KPIs retrieved', data);
  }),

  /**
   * GET /api/v1/dashboard/recent-alerts
   * Returns the most recent N alerts.
   * Query param: limit (default 10, max 50)
   */
  recentAlerts: asyncHandler(async (req: Request, res: Response) => {
    const rawLimit = Number(req.query.limit) || 10;
    const limit = Math.min(rawLimit, 50);
    const data = await dashboardService.getRecentAlerts(limit);
    return sendSuccess(res, 'Recent alerts retrieved', data);
  }),

  /**
   * GET /api/v1/dashboard/recent-trips
   * Returns the most recent N trips.
   * Query param: limit (default 10, max 50)
   */
  recentTrips: asyncHandler(async (req: Request, res: Response) => {
    const rawLimit = Number(req.query.limit) || 10;
    const limit = Math.min(rawLimit, 50);
    const data = await dashboardService.getRecentTrips(limit);
    return sendSuccess(res, 'Recent trips retrieved', data);
  }),

  /**
   * GET /api/v1/dashboard/live-summary
   * Real-time snapshot of active vehicles, in-progress trips,
   * and unresolved/critical alert counts.
   */
  liveSummary: asyncHandler(async (_req: Request, res: Response) => {
    const data = await dashboardService.getLiveSummary();
    return sendSuccess(res, 'Live summary retrieved', data);
  }),
};
