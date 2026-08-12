import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { generateChallanNumber } from '../utils/challanGenerator.js';
import { ChallanStatus, MovementType } from '@prisma/client';

export interface ChallanFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ChallanStatus;
  customerId?: string;
}

export interface CreateChallanInput {
  customerId: string;
  status: ChallanStatus;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export const getChallans = async (params: ChallanFilterParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (params.status) {
    whereClause.status = params.status;
  }

  if (params.customerId) {
    whereClause.customerId = params.customerId;
  }

  if (params.search) {
    const searchLower = params.search.trim();
    whereClause.OR = [
      { challanNumber: { contains: searchLower } },
      { customer: { customerName: { contains: searchLower } } },
      { customer: { businessName: { contains: searchLower } } },
      { creator: { name: { contains: searchLower } } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.salesChallan.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        customer: {
          select: {
            id: true,
            customerName: true,
            businessName: true,
            mobileNumber: true,
            email: true,
          },
        },
        creator: {
          select: { id: true, name: true, email: true, role: true },
        },
        items: true,
      },
    }),
    prisma.salesChallan.count({ where: whereClause }),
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

export const getChallanById = async (id: string) => {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: {
      customer: true,
      creator: {
        select: { id: true, name: true, email: true, role: true },
      },
      items: {
        include: {
          product: {
            select: {
              id: true,
              productName: true,
              sku: true,
              currentStock: true,
            },
          },
        },
      },
    },
  });

  if (!challan) {
    throw new ApiError(404, 'Sales Challan not found');
  }

  return challan;
};

export const createChallan = async (input: CreateChallanInput, userId: string) => {
  // 1. Verify customer exists
  const customer = await prisma.customer.findUnique({
    where: { id: input.customerId },
  });
  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  // 2. Fetch all products referenced in items
  const productIds = input.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(400, 'One or more selected products do not exist');
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  // 3. Build line items with SNAPSHOT product data
  let totalQuantity = 0;
  let totalAmount = 0;

  const itemSnapshots = input.items.map((item) => {
    const product = productMap.get(item.productId)!;
    const unitPriceSnapshot = product.unitPrice;
    const totalPriceSnapshot = unitPriceSnapshot * item.quantity;

    totalQuantity += item.quantity;
    totalAmount += totalPriceSnapshot;

    return {
      productId: product.id,
      productNameSnapshot: product.productName,
      skuSnapshot: product.sku,
      unitPriceSnapshot,
      quantity: item.quantity,
      totalPriceSnapshot,
    };
  });

  const challanNumber = await generateChallanNumber();

  // 4. Handle creation logic
  if (input.status === ChallanStatus.DRAFT) {
    // Save as DRAFT: Zero stock reduction
    return prisma.salesChallan.create({
      data: {
        challanNumber,
        customerId: input.customerId,
        totalQuantity,
        totalAmount,
        status: ChallanStatus.DRAFT,
        createdBy: userId,
        items: {
          create: itemSnapshots,
        },
      },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: true,
      },
    });
  }

  // If status === CONFIRMED: Perform ATOMIC stock reduction
  return prisma.$transaction(async (tx) => {
    // Validate stock for ALL items upfront
    for (const item of input.items) {
      const product = productMap.get(item.productId)!;
      // Fetch fresh stock within transaction context
      const freshProduct = await tx.product.findUnique({ where: { id: item.productId } });
      if (!freshProduct || freshProduct.currentStock < item.quantity) {
        const available = freshProduct ? freshProduct.currentStock : 0;
        throw new ApiError(
          400,
          `Insufficient stock for product '${product.productName}' (${product.sku}). Available: ${available}, Requested: ${item.quantity}`,
          undefined,
          {
            productName: product.productName,
            sku: product.sku,
            availableStock: available,
            requestedQuantity: item.quantity,
          }
        );
      }
    }

    // Deduct stock and log stock movement for ALL items
    for (const item of input.items) {
      const freshProduct = await tx.product.findUnique({ where: { id: item.productId } });
      const newStock = freshProduct!.currentStock - item.quantity;

      await tx.product.update({
        where: { id: item.productId },
        data: { currentStock: newStock },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantityChanged: item.quantity,
          movementType: MovementType.OUT,
          reason: `Sales Challan Confirmation #${challanNumber}`,
          createdBy: userId,
        },
      });
    }

    // Save challan as CONFIRMED
    const createdChallan = await tx.salesChallan.create({
      data: {
        challanNumber,
        customerId: input.customerId,
        totalQuantity,
        totalAmount,
        status: ChallanStatus.CONFIRMED,
        createdBy: userId,
        items: {
          create: itemSnapshots,
        },
      },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: true,
      },
    });

    return createdChallan;
  });
};

export const confirmChallan = async (id: string, userId: string) => {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!challan) {
    throw new ApiError(404, 'Sales Challan not found');
  }

  if (challan.status === ChallanStatus.CONFIRMED) {
    throw new ApiError(400, 'Sales Challan is already confirmed');
  }

  if (challan.status === ChallanStatus.CANCELLED) {
    throw new ApiError(400, 'Cannot confirm a cancelled Sales Challan');
  }

  return prisma.$transaction(async (tx) => {
    // 1. Verify stock for all items
    for (const item of challan.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product || product.currentStock < item.quantity) {
        const available = product ? product.currentStock : 0;
        throw new ApiError(
          400,
          `Insufficient stock for product '${item.productNameSnapshot}' (${item.skuSnapshot}). Available: ${available}, Requested: ${item.quantity}`,
          undefined,
          {
            productName: item.productNameSnapshot,
            sku: item.skuSnapshot,
            availableStock: available,
            requestedQuantity: item.quantity,
          }
        );
      }
    }

    // 2. Reduce stock & create stock movements
    for (const item of challan.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      const newStock = product!.currentStock - item.quantity;

      await tx.product.update({
        where: { id: item.productId },
        data: { currentStock: newStock },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantityChanged: item.quantity,
          movementType: MovementType.OUT,
          reason: `Sales Challan Confirmation #${challan.challanNumber}`,
          createdBy: userId,
        },
      });
    }

    // 3. Update Challan status
    const updatedChallan = await tx.salesChallan.update({
      where: { id },
      data: { status: ChallanStatus.CONFIRMED },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: true,
      },
    });

    return updatedChallan;
  });
};

export const cancelChallan = async (id: string, userId: string) => {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!challan) {
    throw new ApiError(404, 'Sales Challan not found');
  }

  if (challan.status === ChallanStatus.CANCELLED) {
    throw new ApiError(400, 'Sales Challan is already cancelled');
  }

  if (challan.status === ChallanStatus.DRAFT) {
    // Simply set status to CANCELLED (no stock was deducted)
    return prisma.salesChallan.update({
      where: { id },
      data: { status: ChallanStatus.CANCELLED },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: true,
      },
    });
  }

  // If status === CONFIRMED: Atomically restore stock & log IN movement
  return prisma.$transaction(async (tx) => {
    for (const item of challan.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (product) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: product.currentStock + item.quantity },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantityChanged: item.quantity,
            movementType: MovementType.IN,
            reason: `Sales Challan Cancellation #${challan.challanNumber}`,
            createdBy: userId,
          },
        });
      }
    }

    return tx.salesChallan.update({
      where: { id },
      data: { status: ChallanStatus.CANCELLED },
      include: {
        customer: true,
        creator: { select: { id: true, name: true, email: true, role: true } },
        items: true,
      },
    });
  });
};
