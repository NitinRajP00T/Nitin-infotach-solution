import { Router } from 'express';
import validate from '../../middleware/validation.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { tripsController } from './trips.controller';
import {
  createTripSchema,
  updateTripSchema,
  idParamSchema,
  assignDriverSchema,
  assignVehicleSchema,
  updateStatusSchema,
} from './trips.validation';

const router = Router();

router.use(authenticate);
router.use(authorize('Super Admin', 'Company Admin', 'Fleet Manager', 'Dispatcher'));

router.get('/', tripsController.list);
router.get('/:id', validate(idParamSchema, 'params'), tripsController.getById);
router.post('/', validate(createTripSchema), tripsController.create);
router.put('/:id', validate(idParamSchema, 'params'), validate(updateTripSchema), tripsController.update);
router.delete('/:id', validate(idParamSchema, 'params'), tripsController.remove);
router.patch('/:id/start', validate(idParamSchema, 'params'), validate(updateStatusSchema), tripsController.start);
router.patch('/:id/complete', validate(idParamSchema, 'params'), validate(updateStatusSchema), tripsController.complete);
router.patch('/:id/cancel', validate(idParamSchema, 'params'), validate(updateStatusSchema), tripsController.cancel);
router.patch('/:id/assign-driver', validate(idParamSchema, 'params'), validate(assignDriverSchema), tripsController.assignDriver);
router.patch('/:id/assign-vehicle', validate(idParamSchema, 'params'), validate(assignVehicleSchema), tripsController.assignVehicle);
router.get('/:id/timeline', validate(idParamSchema, 'params'), tripsController.getTimeline);
router.get('/:id/route', validate(idParamSchema, 'params'), tripsController.getRoute);

export default router;
