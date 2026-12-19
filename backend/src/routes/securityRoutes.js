import { Router } from 'express';
import * as controller from '../controllers/securityController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findingCreateSchema, findingQuerySchema, findingUpdateSchema } from '../validators/cloudValidators.js';

const router = Router();
router.use(authenticate);
router.route('/').get(validate(findingQuerySchema, 'query'), asyncHandler(controller.list)).post(validate(findingCreateSchema), asyncHandler(controller.create));
router.get('/:id', asyncHandler(controller.get));
router.patch('/:id/status', authorize('admin'), validate(findingUpdateSchema), asyncHandler(controller.updateStatus));
router.delete('/:id', authorize('admin'), asyncHandler(controller.remove));
export default router;
