import { Router } from 'express';
import validate from '../../middleware/validation.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { telemetryController } from './telemetry.controller';
import {
  createTelemetrySchema,
  batchTelemetrySchema,
  telemetryQuerySchema,
  vehicleIdParamSchema,
} from './telemetry.validation';

const router = Router();

router.use(authenticate);
router.use(authorize('Super Admin', 'Company Admin', 'Fleet Manager', 'Dispatcher'));

router.post('/', validate(createTelemetrySchema), telemetryController.create);
router.post('/batch', validate(batchTelemetrySchema), telemetryController.createBatch);
router.get('/', validate(telemetryQuerySchema, 'query'), telemetryController.list);
router.get('/:vehicleId', validate(vehicleIdParamSchema, 'params'), telemetryController.getByVehicle);
router.get('/:vehicleId/latest', validate(vehicleIdParamSchema, 'params'), telemetryController.getLatest);
router.get('/:vehicleId/history', validate(vehicleIdParamSchema, 'params'), telemetryController.getHistory);
router.get('/:vehicleId/speed', validate(vehicleIdParamSchema, 'params'), telemetryController.getSpeed);
router.get('/:vehicleId/distance', validate(vehicleIdParamSchema, 'params'), telemetryController.getDistance);

export default router;
