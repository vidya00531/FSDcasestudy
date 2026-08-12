import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { MovementType } from '@prisma/client';

export interface ProductFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  lowStock?: boolean;
}

export const getProducts = async (params: ProductFilterParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (params.search) {
    const searchLower = params.search.trim();
    whereClause.OR = [
      { productName: { contains: searchLower } },
      { sku: { contains: searchLower } },
      { category: { contains: searchLower } },
      { warehouseLocation: { contains: searchLower } },
    ];
  }

  if (params.category) {
    whereClause.category = params.category;
  }

  let data = await prisma.product.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
  });

  if (params.lowStock) {
    data = data.filter((p) => p.currentStock <= p.minimumStockAlertQuantity);
  }

  const total = data.length;
  const paginatedData = data.slice(skip, skip + limit);
  const totalPages = Math.ceil(total / limit) || 1;

  return {
    data: paginatedData,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      stockMovements: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          creator: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      },
    },
  });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  return product;
};

export const createProduct = async (data: any, userId: string) => {
  // Check duplicate SKU
  const existingSku = await prisma.product.findUnique({
    where: { sku: data.sku.toUpperCase().trim() },
  });

  if (existingSku) {
    throw new ApiError(409, `Product with SKU '${data.sku.toUpperCase()}' already exists`);
  }

  const sku = data.sku.toUpperCase().trim();

  // Create product and log initial stock movement if currentStock > 0
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        productName: data.productName,
        sku,
        category: data.category,
        unitPrice: data.unitPrice,
        currentStock: data.currentStock,
        minimumStockAlertQuantity: data.minimumStockAlertQuantity,
        warehouseLocation: data.warehouseLocation,
      },
    });

    if (data.currentStock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          quantityChanged: data.currentStock,
          movementType: MovementType.IN,
          reason: 'Initial Product Stock Ingest',
          createdBy: userId,
        },
      });
    }

    return product;
  });
};

export const updateProduct = async (id: string, data: any) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Product not found');
  }

  if (data.sku && data.sku.toUpperCase().trim() !== existing.sku) {
    const skuCheck = await prisma.product.findUnique({
      where: { sku: data.sku.toUpperCase().trim() },
    });
    if (skuCheck) {
      throw new ApiError(409, `Product with SKU '${data.sku.toUpperCase()}' already exists`);
    }
  }

  return prisma.product.update({
    where: { id },
    data: {
      productName: data.productName,
      sku: data.sku ? data.sku.toUpperCase().trim() : existing.sku,
      category: data.category,
      unitPrice: data.unitPrice,
      currentStock: data.currentStock,
      minimumStockAlertQuantity: data.minimumStockAlertQuantity,
      warehouseLocation: data.warehouseLocation,
    },
  });
};
