import { Router } from 'express';
import validate from '../../middleware/validation.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { vehiclesController } from './vehicles.controller';
import {
  createVehicleSchema,
  updateVehicleSchema,
  idParamSchema,
  assignDriverSchema,
  updateStatusSchema,
} from './vehicles.validation';

const router = Router();

// Protect all vehicle routes
router.use(authenticate);
router.use(authorize('Super Admin', 'Company Admin', 'Fleet Manager', 'Dispatcher'));

router.get('/', vehiclesController.list);
router.get('/:id', validate(idParamSchema, 'params'), vehiclesController.getById);
router.post('/', validate(createVehicleSchema), vehiclesController.create);
router.put('/:id', validate(idParamSchema, 'params'), validate(updateVehicleSchema), vehiclesController.update);
router.delete('/:id', validate(idParamSchema, 'params'), vehiclesController.remove);
router.patch('/:id/status', validate(idParamSchema, 'params'), validate(updateStatusSchema), vehiclesController.patchStatus);
router.patch('/:id/assign-driver', validate(idParamSchema, 'params'), validate(assignDriverSchema), vehiclesController.assignDriver);
router.get('/:id/location', validate(idParamSchema, 'params'), vehiclesController.getLocation);
router.get('/:id/history', validate(idParamSchema, 'params'), vehiclesController.getHistory);

export default router;
