import { prisma } from '../config/prisma.js';

export const generateChallanNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const prefix = `CH-${year}-`;

  // Find latest challan number for current year
  const latestChallan = await prisma.salesChallan.findFirst({
    where: {
      challanNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  let nextSequence = 1;
  if (latestChallan) {
    const parts = latestChallan.challanNumber.split('-');
    if (parts.length === 3) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSequence = lastSeq + 1;
      }
    }
  }

  const paddedSequence = String(nextSequence).padStart(5, '0');
  return `${prefix}${paddedSequence}`;
};
