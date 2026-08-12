import { Request, Response, NextFunction } from 'express';
import * as customerService from '../services/customer.service.js';
import { AuthRequest } from '../types/index.js';
import { CustomerStatus, CustomerType } from '@prisma/client';

export const getCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const search = req.query.search as string;
    const status = req.query.status as CustomerStatus;
    const customerType = req.query.customerType as CustomerType;

    const result = await customerService.getCustomers({ page, limit, search, status, customerType });

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;
    const customer = await customerService.getCustomerById(customerId);
    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customer = await customerService.createCustomer(req.body);
    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;
    const customer = await customerService.updateCustomer(customerId, req.body);
    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

export const addFollowUpNote = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;
    const { note, followUpDate } = req.body;
    const userId = req.user!.userId;

    const followUp = await customerService.addFollowUpNote(customerId, note, followUpDate, userId);
    res.status(201).json({
      success: true,
      message: 'Follow-up note added successfully',
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
};
