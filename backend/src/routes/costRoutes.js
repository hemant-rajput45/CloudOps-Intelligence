import { Router } from 'express';
import * as controller from '../controllers/costController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { costCreateSchema, costQuerySchema, costSummaryQuerySchema, costUpdateSchema } from '../validators/cloudValidators.js';

const router = Router();
router.use(authenticate);
router.get('/summary', validate(costSummaryQuerySchema, 'query'), asyncHandler(controller.summary));
router.route('/').get(validate(costQuerySchema, 'query'), asyncHandler(controller.list)).post(validate(costCreateSchema), asyncHandler(controller.create));
router.route('/:id').get(asyncHandler(controller.get)).patch(validate(costUpdateSchema), asyncHandler(controller.update)).delete(asyncHandler(controller.remove));
export default router;
