import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { dashboardController } from './dashboard.controller';

// ─────────────────────────────────────────────────────────────
// Router Setup
// ─────────────────────────────────────────────────────────────

const router = Router();

/**
 * All dashboard routes require authentication.
 * Analysts, Dispatchers and above can view the dashboard.
 */
router.use(authenticate);
router.use(
  authorize(
    'Super Admin',
    'Company Admin',
    'Fleet Manager',
    'Operations Manager',
    'Dispatcher',
    'Analyst'
  )
);

// ─────────────────────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────────────────────

/**
 * GET /api/v1/dashboard
 * Full overview: KPIs + recent alerts + recent trips + live summary
 */
router.get('/', dashboardController.overview);

/**
 * GET /api/v1/dashboard/kpis
 * Vehicle / trip / alert count cards
 */
router.get('/kpis', dashboardController.kpis);

/**
 * GET /api/v1/dashboard/recent-alerts
 * ?limit=10 (max 50)
 */
router.get('/recent-alerts', dashboardController.recentAlerts);

/**
 * GET /api/v1/dashboard/recent-trips
 * ?limit=10 (max 50)
 */
router.get('/recent-trips', dashboardController.recentTrips);

/**
 * GET /api/v1/dashboard/live-summary
 * Real-time active vehicle / trip / alert snapshot
 */
router.get('/live-summary', dashboardController.liveSummary);

export default router;
