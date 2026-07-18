import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import validate from '../../middleware/validation.middleware';
import { usersController } from './users.controller';
import { createUserSchema, updateUserSchema, userIdParamSchema } from './users.validation';

const router = Router();

router.use(authenticate);
router.use(authorize('Super Admin', 'Company Admin', 'Fleet Manager'));

router.get('/', usersController.getUsers);
router.get('/:id', validate(userIdParamSchema, 'params'), usersController.getUserById);
router.post('/', validate(createUserSchema), usersController.createUser);
router.put('/:id', validate(userIdParamSchema, 'params'), validate(updateUserSchema), usersController.updateUser);
router.delete('/:id', validate(userIdParamSchema, 'params'), usersController.deleteUser);

export default router;
