import { dashboardRepository } from './dashboard.repository';
import { DashboardOverview } from './dashboard.types';

// ─────────────────────────────────────────────────────────────
// Service Functions
// ─────────────────────────────────────────────────────────────

/**
 * Full dashboard overview — all sections in one parallel fetch.
 * Powers GET /api/v1/dashboard
 */
const getOverview = async (): Promise<DashboardOverview> => {
  const [kpis, recentAlerts, recentTrips, liveSummary] = await Promise.all([
    dashboardRepository.getKpis(),
    dashboardRepository.getRecentAlerts(5),
    dashboardRepository.getRecentTrips(5),
    dashboardRepository.getLiveSummary(),
  ]);

  return { kpis, recentAlerts, recentTrips, liveSummary };
};

/**
 * KPI counts only — lightweight for widgets.
 * Powers GET /api/v1/dashboard/kpis
 */
const getKpis = async () => {
  return dashboardRepository.getKpis();
};

/**
 * Recent alerts feed (default: last 10).
 * Powers GET /api/v1/dashboard/recent-alerts
 */
const getRecentAlerts = async (limit?: number) => {
  return dashboardRepository.getRecentAlerts(limit);
};

/**
 * Recent trips feed (default: last 10).
 * Powers GET /api/v1/dashboard/recent-trips
 */
const getRecentTrips = async (limit?: number) => {
  return dashboardRepository.getRecentTrips(limit);
};

/**
 * Real-time live summary snapshot.
 * Powers GET /api/v1/dashboard/live-summary
 */
const getLiveSummary = async () => {
  return dashboardRepository.getLiveSummary();
};

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────

export const dashboardService = {
  getOverview,
  getKpis,
  getRecentAlerts,
  getRecentTrips,
  getLiveSummary,
};
