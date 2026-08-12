import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { MovementType } from '@prisma/client';

export interface StockMovementFilterParams {
  page?: number;
  limit?: number;
  productId?: string;
  movementType?: MovementType;
  search?: string;
}

export const getStockMovements = async (params: StockMovementFilterParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (params.productId) {
    whereClause.productId = params.productId;
  }

  if (params.movementType) {
    whereClause.movementType = params.movementType;
  }

  if (params.search) {
    const searchLower = params.search.trim();
    whereClause.OR = [
      { reason: { contains: searchLower } },
      { product: { productName: { contains: searchLower } } },
      { product: { sku: { contains: searchLower } } },
      { creator: { name: { contains: searchLower } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        product: {
          select: {
            id: true,
            productName: true,
            sku: true,
            category: true,
            currentStock: true,
            warehouseLocation: true,
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    }),
    prisma.stockMovement.count({ where: whereClause }),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const createStockMovement = async (
  productId: string,
  quantityChanged: number,
  movementType: MovementType,
  reason: string,
  userId: string
) => {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    if (movementType === MovementType.OUT) {
      if (product.currentStock < quantityChanged) {
        throw new ApiError(
          400,
          `Insufficient stock for product '${product.productName}' (${product.sku})`,
          undefined,
          {
            availableStock: product.currentStock,
            requestedQuantity: quantityChanged,
          }
        );
      }
    }

    const newStock =
      movementType === MovementType.IN
        ? product.currentStock + quantityChanged
        : product.currentStock - quantityChanged;

    await tx.product.update({
      where: { id: productId },
      data: { currentStock: newStock },
    });

    const movement = await tx.stockMovement.create({
      data: {
        productId,
        quantityChanged,
        movementType,
        reason,
        createdBy: userId,
      },
      include: {
        product: true,
        creator: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    return movement;
  });
};
