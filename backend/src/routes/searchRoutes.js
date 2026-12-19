import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { globalSearchQuerySchema } from '../validators/cloudValidators.js';
import * as controller from '../controllers/searchController.js';

const router = Router();
router.get('/', authenticate, validate(globalSearchQuerySchema, 'query'), asyncHandler(controller.search));
export default router;
