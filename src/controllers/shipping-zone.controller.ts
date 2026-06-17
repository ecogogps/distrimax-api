import { Request, Response } from 'express';
import { ShippingZoneService } from '../services/shipping-zone.service';
import logger from '../utils/logger';

export class ShippingZoneController {
  /**
   * Get all shipping zones
   */
  static async getAllShippingZones(req: Request, res: Response): Promise<void> {
    try {
      const shippingZones = await ShippingZoneService.getAllShippingZones();

      res.json({
        success: true,
        data: shippingZones,
        message: 'Shipping zones retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.getAllShippingZones: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Get shipping zone by ID
   */
  static async getShippingZoneById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      if (!id || isNaN(Number(id))) {
        res.status(400).json({
          success: false,
          error: 'Invalid shipping zone ID'
        });
        return;
      }

      const shippingZone = await ShippingZoneService.getShippingZoneById(Number(id));

      if (!shippingZone) {
        res.status(404).json({
          success: false,
          error: 'Shipping zone not found'
        });
        return;
      }

      res.json({
        success: true,
        data: shippingZone,
        message: 'Shipping zone retrieved successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.getShippingZoneById: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Create a new shipping zone
   */
  static async createShippingZone(req: Request, res: Response): Promise<void> {
    try {
      const { name, price, delivery_time, is_cantonal_head } = req.body;

      const newShippingZone = await ShippingZoneService.createShippingZone({
        name,
        price,
        delivery_time,
        is_cantonal_head: is_cantonal_head || false
      });

      res.status(201).json({
        success: true,
        data: newShippingZone,
        message: 'Shipping zone created successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.createShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && error.message.includes('required')) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Update a shipping zone
   */
  static async updateShippingZone(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, price, delivery_time, is_cantonal_head } = req.body;

      if (!id || isNaN(Number(id))) {
        res.status(400).json({
          success: false,
          error: 'Invalid shipping zone ID'
        });
        return;
      }

      const updatedShippingZone = await ShippingZoneService.updateShippingZone(Number(id), {
        name,
        price,
        delivery_time,
        is_cantonal_head
      });

      if (!updatedShippingZone) {
        res.status(404).json({
          success: false,
          error: 'Shipping zone not found'
        });
        return;
      }

      res.json({
        success: true,
        data: updatedShippingZone,
        message: 'Shipping zone updated successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.updateShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && (error.message.includes('Invalid') || error.message.includes('cannot be'))) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Delete a shipping zone
   */
  static async deleteShippingZone(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id || isNaN(Number(id))) {
        res.status(400).json({
          success: false,
          error: 'Invalid shipping zone ID'
        });
        return;
      }

      const deleted = await ShippingZoneService.deleteShippingZone(Number(id));

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Shipping zone not found'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Shipping zone deleted successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.deleteShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && (error.message.includes('Invalid') || error.message.includes('not found'))) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Get shipping zones by cantonal head status
   */
  static async getShippingZonesByCantonalHead(req: Request, res: Response): Promise<void> {
    try {
      const { cantonal_head } = req.query;
      
      if (cantonal_head === undefined) {
        res.status(400).json({
          success: false,
          error: 'cantonal_head query parameter is required'
        });
        return;
      }

      const isCantonalHead = cantonal_head === 'true';
      const shippingZones = await ShippingZoneService.getShippingZonesByCantonalHead(isCantonalHead);

      res.json({
        success: true,
        data: shippingZones,
        message: `Shipping zones for ${isCantonalHead ? 'cantonal head' : 'outside cantonal head'} retrieved successfully`
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.getShippingZonesByCantonalHead: ${error instanceof Error ? error.message : 'Unknown error'}`);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  /**
   * Calculate shipping cost
   */
  static async calculateShippingCost(req: Request, res: Response): Promise<void> {
    try {
      const { delivery_method, shipping_zone_id } = req.body;

      if (!delivery_method || !['pickup_store', 'home_delivery'].includes(delivery_method)) {
        res.status(400).json({
          success: false,
          error: 'Valid delivery_method is required (pickup_store or home_delivery)'
        });
        return;
      }

      const shippingCost = await ShippingZoneService.calculateShippingCost(
        delivery_method,
        shipping_zone_id ? Number(shipping_zone_id) : undefined
      );

      res.json({
        success: true,
        data: {
          delivery_method,
          shipping_zone_id: shipping_zone_id || null,
          shipping_cost: shippingCost
        },
        message: 'Shipping cost calculated successfully'
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneController.calculateShippingCost: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof Error && (error.message.includes('required') || error.message.includes('Invalid'))) {
        res.status(400).json({
          success: false,
          error: error.message
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}