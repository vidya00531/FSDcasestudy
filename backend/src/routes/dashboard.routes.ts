import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticateToken);

// GET /api/dashboard - Accessible by all authenticated roles
router.get(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  dashboardController.getDashboardData
);

export default router;
