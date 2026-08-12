import { Router } from 'express';
import * as stockController from '../controllers/stock.controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { stockMovementSchema } from '../validators/index.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticateToken);

// GET /api/stock-movements - Accessible by Admin, Warehouse, Accounts
router.get(
  '/',
  authorizeRoles(Role.ADMIN, Role.WAREHOUSE, Role.ACCOUNTS, Role.SALES),
  stockController.getStockMovements
);

// POST /api/stock-movements - Manual stock adjustment, accessible by Admin, Warehouse
router.post(
  '/',
  authorizeRoles(Role.ADMIN, Role.WAREHOUSE),
  validateBody(stockMovementSchema),
  stockController.createStockMovement
);

export default router;
