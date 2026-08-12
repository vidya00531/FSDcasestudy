import { Router } from 'express';
import * as challanController from '../controllers/challan.controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { challanSchema } from '../validators/index.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticateToken);

// GET /api/challans - Accessible by Admin, Sales, Warehouse, Accounts
router.get('/', authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS), challanController.getChallans);

// GET /api/challans/:id - Accessible by Admin, Sales, Warehouse, Accounts
router.get('/:id', authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS), challanController.getChallanById);

// POST /api/challans - Accessible by Admin, Sales
router.post('/', authorizeRoles(Role.ADMIN, Role.SALES), validateBody(challanSchema), challanController.createChallan);

// POST /api/challans/:id/confirm - Accessible by Admin, Sales
router.post('/:id/confirm', authorizeRoles(Role.ADMIN, Role.SALES), challanController.confirmChallan);

// POST /api/challans/:id/cancel - Accessible by Admin, Sales
router.post('/:id/cancel', authorizeRoles(Role.ADMIN, Role.SALES), challanController.cancelChallan);

export default router;
