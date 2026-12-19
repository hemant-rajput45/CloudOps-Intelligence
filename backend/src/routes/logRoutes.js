import { Router } from 'express';
import * as controller from '../controllers/logController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logCreateSchema, logQuerySchema } from '../validators/cloudValidators.js';

const router = Router();
router.use(authenticate);
router.get('/counts', asyncHandler(controller.counts));
router.route('/').get(validate(logQuerySchema, 'query'), asyncHandler(controller.list)).post(validate(logCreateSchema), asyncHandler(controller.create));
router.get('/:id', asyncHandler(controller.get));
export default router;
