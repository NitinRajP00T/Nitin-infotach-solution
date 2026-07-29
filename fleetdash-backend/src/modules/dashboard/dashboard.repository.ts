import Vehicle from '../../database/models/Vehicle.model';
import Trip from '../../database/models/Trip.model';
import Alert from '../../database/models/Alert.model';
import {
  DashboardKpis,
  RecentAlertsResult,
  RecentTripsResult,
  LiveSummary,
} from './dashboard.types';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

/** Start-of-today UTC */
const todayStart = (): Date => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// ─────────────────────────────────────────────────────────────
// Repository
// ─────────────────────────────────────────────────────────────

/**
 * Aggregate KPI counts from Vehicle, Trip and Alert collections.
 * Runs all counts in parallel for minimal latency.
 */
const getKpis = async (): Promise<DashboardKpis> => {
  const today = todayStart();

  const [
    vehicleStats,
    tripStats,
    tripsToday,
    alertStats,
    alertsToday,
  ] = await Promise.all([
    // Vehicle status breakdown
    Vehicle.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Trip status breakdown + total
    Trip.aggregate<{ _id: string | null; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Trips created today
    Trip.countDocuments({ createdAt: { $gte: today } }),

    // Alert status + critical count
    Alert.aggregate<{
      byStatus: Array<{ _id: string; count: number }>;
      critical: Array<{ total: number }>;
      total: Array<{ total: number }>;
    }>([
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          critical: [{ $match: { severity: 'critical' } }, { $count: 'total' }],
          total: [{ $count: 'total' }],
        },
      },
    ]),

    // Alerts created today
    Alert.countDocuments({ createdAt: { $gte: today } }),
  ]);

  // ── Vehicles ──
  const vMap: Record<string, number> = {};
  vehicleStats.forEach((s) => { vMap[s._id] = s.count; });
  const totalVehicles = Object.values(vMap).reduce((a, b) => a + b, 0);

  // ── Trips ──
  const tMap: Record<string, number> = {};
  tripStats.forEach((s) => { if (s._id) tMap[s._id] = s.count; });
  const totalTrips = Object.values(tMap).reduce((a, b) => a + b, 0);

  // ── Alerts (facet result) ──
  const alertFacet = alertStats[0] ?? { byStatus: [], critical: [], total: [] };
  const aStatusMap: Record<string, number> = {};
  (alertFacet.byStatus as Array<{ _id: string; count: number }>).forEach(
    (s) => { if (s._id) aStatusMap[s._id] = s.count; }
  );
  const totalAlerts = (alertFacet.total as Array<{ total: number }>)[0]?.total ?? 0;
  const criticalAlerts = (alertFacet.critical as Array<{ total: number }>)[0]?.total ?? 0;

  return {
    vehicles: {
      total: totalVehicles,
      active: vMap['active'] ?? 0,
      inactive: vMap['inactive'] ?? 0,
      maintenance: vMap['maintenance'] ?? 0,
    },
    trips: {
      total: totalTrips,
      scheduled: tMap['scheduled'] ?? 0,
      inProgress: tMap['in_progress'] ?? 0,
      completed: tMap['completed'] ?? 0,
      cancelled: tMap['cancelled'] ?? 0,
      todayTotal: tripsToday,
    },
    alerts: {
      total: totalAlerts,
      active: aStatusMap['active'] ?? 0,
      critical: criticalAlerts,
      todayTotal: alertsToday,
    },
    drivers: {
      // Driver model is not yet implemented — count vehicles with an assigned driver
      total: await Vehicle.countDocuments({
        assignedDriver: { $ne: null },
      }),
    },
  };
};

/**
 * Fetch the N most recent alerts, populated with vehicle info.
 */
const getRecentAlerts = async (limit = 10): Promise<RecentAlertsResult> => {
  const [alerts, total] = await Promise.all([
    Alert.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('vehicle', 'vin licensePlate make')
      .populate('driver', '_id')
      .select('type severity status title message vehicle driver createdAt')
      .lean()
      .exec(),
    Alert.countDocuments(),
  ]);

  return { alerts: alerts as unknown as RecentAlertsResult['alerts'], total };
};

/**
 * Fetch the N most recent trips, populated with vehicle info.
 */
const getRecentTrips = async (limit = 10): Promise<RecentTripsResult> => {
  const [trips, total] = await Promise.all([
    Trip.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('vehicle', 'vin licensePlate make')
      .populate('driver', '_id')
      .select('tripNumber title status vehicle driver startTime endTime createdAt')
      .lean()
      .exec(),
    Trip.countDocuments(),
  ]);

  return { trips: trips as unknown as RecentTripsResult['trips'], total };
};

/**
 * Real-time snapshot: online vehicles (active), trips in-progress,
 * and unresolved / critical alert counts.
 */
const getLiveSummary = async (): Promise<LiveSummary> => {
  const [vehiclesOnline, tripsInProgress, activeAlerts, criticalAlerts] =
    await Promise.all([
      Vehicle.countDocuments({ status: 'active' }),
      Trip.countDocuments({ status: 'in_progress' }),
      Alert.countDocuments({ status: 'active' }),
      Alert.countDocuments({ status: 'active', severity: 'critical' }),
    ]);

  return {
    vehiclesOnline,
    tripsInProgress,
    activeAlerts,
    criticalAlerts,
    generatedAt: new Date().toISOString(),
  };
};

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────

export const dashboardRepository = {
  getKpis,
  getRecentAlerts,
  getRecentTrips,
  getLiveSummary,
};
