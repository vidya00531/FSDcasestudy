import { Request, Response, NextFunction } from 'express';
import * as stockService from '../services/stock.service.js';
import { AuthRequest } from '../types/index.js';
import { MovementType } from '@prisma/client';

export const getStockMovements = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    const productId = req.query.productId as string;
    const movementType = req.query.movementType as MovementType;
    const search = req.query.search as string;

    const result = await stockService.getStockMovements({ page, limit, productId, movementType, search });

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const createStockMovement = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { productId, quantityChanged, movementType, reason } = req.body;
    const userId = req.user!.userId;

    const movement = await stockService.createStockMovement(
      productId,
      quantityChanged,
      movementType,
      reason,
      userId
    );

    res.status(201).json({
      success: true,
      message: `Stock movement recorded successfully. Product stock updated.`,
      data: movement,
    });
  } catch (error) {
    next(error);
  }
};
