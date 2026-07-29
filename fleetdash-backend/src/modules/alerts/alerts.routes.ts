import { Router } from 'express';
import validate from '../../middleware/validation.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { alertsController } from './alerts.controller';
import {
  idParamSchema,
  createAlertSchema,
  listAlertsQuerySchema,
} from './alerts.validation';

// ─────────────────────────────────────────────────────────────
// Router Setup
// ─────────────────────────────────────────────────────────────

const router = Router();

/**
 * All alert routes require a valid JWT (authenticate) and at minimum
 * a Dispatcher role (all operational roles can view/manage alerts).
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
 * GET /api/v1/alerts
 * Paginated list of alerts with optional filters
 * Query: page, limit, status, type, severity, vehicle, driver
 */
router.get(
  '/',
  validate(listAlertsQuerySchema, 'query'),
  alertsController.list
);

/**
 * GET /api/v1/alerts/:id
 * Fetch a single alert by ID
 */
router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  alertsController.getById
);

/**
 * POST /api/v1/alerts
 * Create a new alert (system-generated or manual)
 */
router.post(
  '/',
  authorize('Super Admin', 'Company Admin', 'Fleet Manager', 'Operations Manager'),
  validate(createAlertSchema),
  alertsController.create
);

/**
 * PATCH /api/v1/alerts/:id/read
 * Mark a single alert as read
 */
router.patch(
  '/:id/read',
  validate(idParamSchema, 'params'),
  alertsController.markRead
);

/**
 * PATCH /api/v1/alerts/:id/resolve
 * Mark a single alert as resolved (records who resolved it)
 */
router.patch(
  '/:id/resolve',
  authorize('Super Admin', 'Company Admin', 'Fleet Manager', 'Operations Manager', 'Dispatcher'),
  validate(idParamSchema, 'params'),
  alertsController.resolve
);

/**
 * DELETE /api/v1/alerts/:id
 * Permanently delete an alert
 */
router.delete(
  '/:id',
  authorize('Super Admin', 'Company Admin', 'Fleet Manager'),
  validate(idParamSchema, 'params'),
  alertsController.remove
);

export default router;
