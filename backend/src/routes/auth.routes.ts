import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema } from '../validators/index.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', validateBody(loginSchema), authController.login);
router.get('/profile', authenticateToken, authController.getProfile);

export default router;
