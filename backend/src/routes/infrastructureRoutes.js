import { Router } from 'express';
import * as controller from '../controllers/infrastructureController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { infrastructureCreateSchema, infrastructureQuerySchema, infrastructureUpdateSchema } from '../validators/cloudValidators.js';

const router = Router();
router.use(authenticate);
router.route('/').get(validate(infrastructureQuerySchema, 'query'), asyncHandler(controller.list)).post(validate(infrastructureCreateSchema), asyncHandler(controller.create));
router.route('/:id').get(asyncHandler(controller.get)).patch(validate(infrastructureUpdateSchema), asyncHandler(controller.update)).delete(asyncHandler(controller.remove));
export default router;
