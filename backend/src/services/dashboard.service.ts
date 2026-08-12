import { prisma } from '../config/prisma.js';

export const getDashboardMetrics = async () => {
  const [
    totalCustomers,
    totalProducts,
    products,
    draftChallans,
    confirmedChallans,
    recentChallans,
    recentMovements,
    upcomingFollowUps,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.product.count(),
    prisma.product.findMany({
      select: { currentStock: true, minimumStockAlertQuantity: true },
    }),
    prisma.salesChallan.count({ where: { status: 'DRAFT' } }),
    prisma.salesChallan.count({ where: { status: 'CONFIRMED' } }),
    prisma.salesChallan.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { customerName: true, businessName: true } },
        creator: { select: { name: true } },
      },
    }),
    prisma.stockMovement.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { productName: true, sku: true } },
        creator: { select: { name: true } },
      },
    }),
    prisma.customer.findMany({
      where: {
        followUpDate: {
          gte: new Date(),
        },
      },
      take: 5,
      orderBy: { followUpDate: 'asc' },
      select: {
        id: true,
        customerName: true,
        businessName: true,
        mobileNumber: true,
        followUpDate: true,
        notes: true,
      },
    }),
  ]);

  const totalStock = products.reduce((sum, p) => sum + p.currentStock, 0);
  const lowStockCount = products.filter((p) => p.currentStock <= p.minimumStockAlertQuantity).length;
  const outOfStockCount = products.filter((p) => p.currentStock === 0).length;

  const confirmedChallanAmounts = await prisma.salesChallan.aggregate({
    where: { status: 'CONFIRMED' },
    _sum: { totalAmount: true },
  });

  return {
    metrics: {
      totalCustomers,
      totalProducts,
      totalStock,
      lowStockCount,
      outOfStockCount,
      draftChallans,
      confirmedChallans,
      totalSalesRevenue: confirmedChallanAmounts._sum.totalAmount || 0,
    },
    recentChallans,
    recentMovements,
    upcomingFollowUps,
  };
};
