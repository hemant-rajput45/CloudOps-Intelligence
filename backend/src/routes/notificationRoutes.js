import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { notificationListQuerySchema } from '../validators/cloudValidators.js';
import * as controller from '../controllers/notificationController.js';

const router = Router();
router.use(authenticate);
router.get('/unread-count', asyncHandler(controller.unreadCount));
router.get('/', validate(notificationListQuerySchema, 'query'), asyncHandler(controller.list));
router.patch('/read-all', asyncHandler(controller.markAllRead));
router.patch('/:id/read', asyncHandler(controller.markRead));
router.delete('/:id', asyncHandler(controller.remove));
export default router;
