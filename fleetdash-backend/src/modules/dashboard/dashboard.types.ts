// ─────────────────────────────────────────────────────────────
// Dashboard – Response Shape Types
// ─────────────────────────────────────────────────────────────

/** GET /api/v1/dashboard/kpis */
export interface DashboardKpis {
  vehicles: {
    total: number;
    active: number;
    inactive: number;
    maintenance: number;
  };
  trips: {
    total: number;
    scheduled: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    todayTotal: number;
  };
  alerts: {
    total: number;
    active: number;
    critical: number;
    todayTotal: number;
  };
  drivers: {
    total: number;
  };
}

/** GET /api/v1/dashboard/recent-alerts */
export interface RecentAlertsResult {
  alerts: Array<{
    _id: string;
    type: string;
    severity: string;
    status: string;
    title: string;
    message: string;
    vehicle?: { _id: string; vin?: string; licensePlate?: string; make?: string } | null;
    driver?: { _id: string } | null;
    createdAt: Date;
  }>;
  total: number;
}

/** GET /api/v1/dashboard/recent-trips */
export interface RecentTripsResult {
  trips: Array<{
    _id: string;
    tripNumber?: string;
    title?: string;
    status: string;
    vehicle?: { _id: string; vin?: string; licensePlate?: string; make?: string } | null;
    driver?: { _id: string } | null;
    startTime?: Date;
    endTime?: Date;
    createdAt: Date;
  }>;
  total: number;
}

/** GET /api/v1/dashboard/live-summary */
export interface LiveSummary {
  vehiclesOnline: number;
  tripsInProgress: number;
  activeAlerts: number;
  criticalAlerts: number;
  generatedAt: string;
}

/** GET /api/v1/dashboard (full overview) */
export interface DashboardOverview {
  kpis: DashboardKpis;
  recentAlerts: RecentAlertsResult;
  recentTrips: RecentTripsResult;
  liveSummary: LiveSummary;
}
