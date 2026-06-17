import { Request, Response, NextFunction } from 'express';
import { StatsService } from '../services/stats.service';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

export class StatsController {
  /**
   * Get sales statistics
   */
  static async getSalesStats(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const period = (req.query.period as string) || 'month';
      const startDate = req.query.start_date as string;
      const endDate = req.query.end_date as string;
      
      if (!['day', 'week', 'month', 'year'].includes(period)) {
        throw new ApiError(400, "Period must be one of: 'day', 'week', 'month', 'year'");
      }
      
      const stats = await StatsService.getSalesStats(
        period as 'day' | 'week' | 'month' | 'year',
        startDate,
        endDate
      );
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get product statistics
   */
  static async getProductStats(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const period = (req.query.period as string) || 'month';
      const limit = parseInt(req.query.limit as string) || 10;
      const categoryId = req.query.category_id ? parseInt(req.query.category_id as string) : undefined;
      
      if (!['day', 'week', 'month', 'year'].includes(period)) {
        throw new ApiError(400, "Period must be one of: 'day', 'week', 'month', 'year'");
      }
      
      const stats = await StatsService.getProductStats(
        period as 'day' | 'week' | 'month' | 'year',
        limit,
        categoryId
      );
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get customer statistics
   */
  static async getCustomerStats(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const period = (req.query.period as string) || 'month';
      const limit = parseInt(req.query.limit as string) || 10;
      
      if (!['day', 'week', 'month', 'year'].includes(period)) {
        throw new ApiError(400, "Period must be one of: 'day', 'week', 'month', 'year'");
      }
      
      const stats = await StatsService.getCustomerStats(
        period as 'day' | 'week' | 'month' | 'year',
        limit
      );
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get overview statistics for dashboard
   */
  static async getOverview(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const period = (req.query.period as string) || 'week';
      
      if (!['day', 'week', 'month', 'year'].includes(period)) {
        throw new ApiError(400, "Period must be one of: 'day', 'week', 'month', 'year'");
      }
      
      const stats = await StatsService.getOverview(
        period as 'day' | 'week' | 'month' | 'year'
      );
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}
