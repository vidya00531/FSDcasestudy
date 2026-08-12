import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/apiError.js';
import { CustomerStatus, CustomerType } from '@prisma/client';

export interface CustomerFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CustomerStatus;
  customerType?: CustomerType;
}

export const getCustomers = async (params: CustomerFilterParams) => {
  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, Math.min(100, params.limit || 10));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (params.search) {
    const searchLower = params.search.trim();
    whereClause.OR = [
      { customerName: { contains: searchLower } },
      { businessName: { contains: searchLower } },
      { mobileNumber: { contains: searchLower } },
      { email: { contains: searchLower } },
    ];
  }

  if (params.status) {
    whereClause.status = params.status;
  }

  if (params.customerType) {
    whereClause.customerType = params.customerType;
  }

  const [data, total] = await Promise.all([
    prisma.customer.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        _count: {
          select: { followUps: true, challans: true },
        },
      },
    }),
    prisma.customer.count({ where: whereClause }),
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

export const getCustomerById = async (id: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      followUps: {
        orderBy: { createdAt: 'desc' },
        include: {
          creator: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      },
      challans: {
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
        },
      },
    },
  });

  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  return customer;
};

export const createCustomer = async (data: any) => {
  return prisma.customer.create({
    data: {
      customerName: data.customerName,
      mobileNumber: data.mobileNumber,
      email: data.email,
      businessName: data.businessName,
      gstNumber: data.gstNumber || null,
      customerType: data.customerType,
      address: data.address,
      status: data.status,
      followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
      notes: data.notes || null,
    },
  });
};

export const updateCustomer = async (id: string, data: any) => {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Customer not found');
  }

  return prisma.customer.update({
    where: { id },
    data: {
      customerName: data.customerName,
      mobileNumber: data.mobileNumber,
      email: data.email,
      businessName: data.businessName,
      gstNumber: data.gstNumber !== undefined ? data.gstNumber : existing.gstNumber,
      customerType: data.customerType,
      address: data.address,
      status: data.status,
      followUpDate: data.followUpDate !== undefined ? (data.followUpDate ? new Date(data.followUpDate) : null) : existing.followUpDate,
      notes: data.notes !== undefined ? data.notes : existing.notes,
    },
  });
};

export const addFollowUpNote = async (customerId: string, note: string, followUpDate: string | null | undefined, userId: string) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  const parsedFollowUpDate = followUpDate ? new Date(followUpDate) : null;

  const [followUp] = await prisma.$transaction([
    prisma.followUpNote.create({
      data: {
        customerId,
        note,
        followUpDate: parsedFollowUpDate,
        createdBy: userId,
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    }),
    prisma.customer.update({
      where: { id: customerId },
      data: {
        followUpDate: parsedFollowUpDate !== undefined ? parsedFollowUpDate : customer.followUpDate,
      },
    }),
  ]);

  return followUp;
};
