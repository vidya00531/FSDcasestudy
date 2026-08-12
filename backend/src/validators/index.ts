import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'], {
    errorMap: () => ({ message: 'Invalid role selected' }),
  }),
});

export const customerSchema = z.object({
  customerName: z.string().min(2, 'Customer name must be at least 2 characters'),
  mobileNumber: z.string().regex(/^[0-9+\-\s]{8,15}$/, 'Invalid mobile number format'),
  email: z.string().email('Invalid email address'),
  businessName: z.string().min(2, 'Business name is required'),
  gstNumber: z.string().optional().refine((val) => !val || /^[0-9A-Z]{15}$/i.test(val), {
    message: 'GST number must be a valid 15-character GSTIN format',
  }),
  customerType: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR'], {
    errorMap: () => ({ message: 'Invalid customer type' }),
  }),
  address: z.string().min(5, 'Address must be at least 5 characters').optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE'], {
    errorMap: () => ({ message: 'Invalid customer status' }),
  }),
  followUpDate: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const followUpSchema = z.object({
  note: z.string().min(3, 'Follow-up note must be at least 3 characters'),
  followUpDate: z.string().nullable().optional(),
});

export const productSchema = z.object({
  productName: z.string().min(2, 'Product name is required'),
  sku: z.string().min(3, 'SKU must be at least 3 characters'),
  category: z.string().min(2, 'Category is required'),
  unitPrice: z.number().positive('Unit price must be greater than zero'),
  currentStock: z.number().int('Stock must be an integer').min(0, 'Stock cannot be negative'),
  minimumStockAlertQuantity: z.number().int().min(0, 'Minimum stock alert quantity must be non-negative'),
  warehouseLocation: z.string().min(2, 'Warehouse location is required'),
});

export const stockMovementSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantityChanged: z.number().int().positive('Quantity must be a positive integer'),
  movementType: z.enum(['IN', 'OUT'], {
    errorMap: () => ({ message: 'Movement type must be IN or OUT' }),
  }),
  reason: z.string().min(3, 'Reason is required'),
});

export const challanItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
});

export const challanSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  status: z.enum(['DRAFT', 'CONFIRMED'], {
    errorMap: () => ({ message: 'Status must be DRAFT or CONFIRMED' }),
  }),
  items: z.array(challanItemSchema).min(1, 'At least one product item is required'),
});
