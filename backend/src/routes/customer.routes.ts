import { Router } from 'express';
import * as customerController from '../controllers/customer.controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { customerSchema, followUpSchema } from '../validators/index.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticateToken);

// GET /api/customers - Accessible by Admin, Sales, Accounts
router.get('/', authorizeRoles(Role.ADMIN, Role.SALES, Role.ACCOUNTS), customerController.getCustomers);

// GET /api/customers/:id - Accessible by Admin, Sales, Accounts
router.get('/:id', authorizeRoles(Role.ADMIN, Role.SALES, Role.ACCOUNTS), customerController.getCustomerById);

// POST /api/customers - Accessible by Admin, Sales
router.post('/', authorizeRoles(Role.ADMIN, Role.SALES), validateBody(customerSchema), customerController.createCustomer);

// PUT /api/customers/:id - Accessible by Admin, Sales
router.put('/:id', authorizeRoles(Role.ADMIN, Role.SALES), validateBody(customerSchema), customerController.updateCustomer);

// POST /api/customers/:id/follow-ups - Accessible by Admin, Sales
router.post(
  '/:id/follow-ups',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateBody(followUpSchema),
  customerController.addFollowUpNote
);

export default router;
