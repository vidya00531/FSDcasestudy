import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { productSchema } from '../validators/index.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticateToken);

// GET /api/products - Accessible by all authenticated roles (Admin, Sales, Warehouse, Accounts)
router.get('/', authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS), productController.getProducts);

// GET /api/products/:id - Accessible by all authenticated roles
router.get('/:id', authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS), productController.getProductById);

// POST /api/products - Accessible by Admin, Warehouse
router.post('/', authorizeRoles(Role.ADMIN, Role.WAREHOUSE), validateBody(productSchema), productController.createProduct);

// PUT /api/products/:id - Accessible by Admin, Warehouse
router.put('/:id', authorizeRoles(Role.ADMIN, Role.WAREHOUSE), validateBody(productSchema), productController.updateProduct);

export default router;
