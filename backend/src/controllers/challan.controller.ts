import { Request, Response, NextFunction } from 'express';
import * as challanService from '../services/challan.service.js';
import { AuthRequest } from '../types/index.js';
import { ChallanStatus } from '@prisma/client';

export const getChallans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const search = req.query.search as string;
    const status = req.query.status as ChallanStatus;
    const customerId = req.query.customerId as string;

    const result = await challanService.getChallans({ page, limit, search, status, customerId });

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getChallanById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const challanId = Array.isArray(id) ? id[0] : id;
    const challan = await challanService.getChallanById(challanId);
    res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
};

export const createChallan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const challan = await challanService.createChallan(req.body, userId);
    res.status(201).json({
      success: true,
      message: `Sales Challan ${challan.challanNumber} created successfully (${challan.status}).`,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
};

export const confirmChallan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const challanId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;
    const challan = await challanService.confirmChallan(challanId, userId);

    res.status(200).json({
      success: true,
      message: `Sales Challan ${challan.challanNumber} confirmed successfully. Product stock updated.`,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelChallan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const challanId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;
    const challan = await challanService.cancelChallan(challanId, userId);

    res.status(200).json({
      success: true,
      message: `Sales Challan ${challan.challanNumber} cancelled successfully.`,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
};
