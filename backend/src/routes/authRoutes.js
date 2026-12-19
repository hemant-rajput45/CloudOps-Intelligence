import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, passwordChangeSchema, profileUpdateSchema, registerSchema } from '../validators/authValidators.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.post('/register', validate(registerSchema), asyncHandler(auth.register));
router.post('/login', validate(loginSchema), asyncHandler(auth.login));
router.get('/me', authenticate, asyncHandler(auth.me));
router.patch('/me', authenticate, validate(profileUpdateSchema), asyncHandler(auth.updateMe));
router.post('/change-password', authenticate, validate(passwordChangeSchema), asyncHandler(auth.changePassword));
router.post('/logout', authenticate, asyncHandler(auth.logout));
export default router;
