import { ShippingZone, ShippingZoneModel } from '../models/shipping-zone.model';
import logger from '../utils/logger';

export class ShippingZoneService {
  /**
   * Get all shipping zones
   */
  static async getAllShippingZones(): Promise<ShippingZone[]> {
    try {
      return await ShippingZoneModel.findAll();
    } catch (error) {
      logger.error(`Error in ShippingZoneService.getAllShippingZones: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to retrieve shipping zones');
    }
  }

  /**
   * Get shipping zone by ID
   */
  static async getShippingZoneById(id: number): Promise<ShippingZone | null> {
    try {
      if (!id || id <= 0) {
        throw new Error('Invalid shipping zone ID');
      }

      return await ShippingZoneModel.findById(id);
    } catch (error) {
      logger.error(`Error in ShippingZoneService.getShippingZoneById: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to retrieve shipping zone');
    }
  }

  /**
   * Create a new shipping zone
   */
  static async createShippingZone(shippingZoneData: Omit<ShippingZone, 'id' | 'created_at' | 'updated_at'>): Promise<ShippingZone> {
    try {
      // Validation
      if (!shippingZoneData.name || shippingZoneData.name.trim().length === 0) {
        throw new Error('Shipping zone name is required');
      }

      if (!shippingZoneData.price || shippingZoneData.price < 0) {
        throw new Error('Valid shipping zone price is required');
      }

      if (!shippingZoneData.delivery_time || shippingZoneData.delivery_time.trim().length === 0) {
        throw new Error('Delivery time is required');
      }

      return await ShippingZoneModel.create({
        name: shippingZoneData.name.trim(),
        price: Number(shippingZoneData.price),
        delivery_time: shippingZoneData.delivery_time.trim(),
        is_cantonal_head: Boolean(shippingZoneData.is_cantonal_head)
      });
    } catch (error) {
      logger.error(`Error in ShippingZoneService.createShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && error.message.includes('required')) {
        throw error;
      }
      throw new Error('Failed to create shipping zone');
    }
  }

  /**
   * Update a shipping zone
   */
  static async updateShippingZone(id: number, shippingZoneData: Partial<Omit<ShippingZone, 'id' | 'created_at' | 'updated_at'>>): Promise<ShippingZone | null> {
    try {
      if (!id || id <= 0) {
        throw new Error('Invalid shipping zone ID');
      }

      // Validation for provided fields
      if (shippingZoneData.name !== undefined) {
        if (!shippingZoneData.name || shippingZoneData.name.trim().length === 0) {
          throw new Error('Shipping zone name cannot be empty');
        }
        shippingZoneData.name = shippingZoneData.name.trim();
      }

      if (shippingZoneData.price !== undefined) {
        if (shippingZoneData.price < 0) {
          throw new Error('Shipping zone price cannot be negative');
        }
        shippingZoneData.price = Number(shippingZoneData.price);
      }

      if (shippingZoneData.delivery_time !== undefined) {
        if (!shippingZoneData.delivery_time || shippingZoneData.delivery_time.trim().length === 0) {
          throw new Error('Delivery time cannot be empty');
        }
        shippingZoneData.delivery_time = shippingZoneData.delivery_time.trim();
      }

      return await ShippingZoneModel.update(id, shippingZoneData);
    } catch (error) {
      logger.error(`Error in ShippingZoneService.updateShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && (error.message.includes('Invalid') || error.message.includes('cannot be'))) {
        throw error;
      }
      throw new Error('Failed to update shipping zone');
    }
  }

  /**
   * Delete a shipping zone
   */
  static async deleteShippingZone(id: number): Promise<boolean> {
    try {
      if (!id || id <= 0) {
        throw new Error('Invalid shipping zone ID');
      }

      // Check if shipping zone exists
      const existingZone = await ShippingZoneModel.findById(id);
      if (!existingZone) {
        throw new Error('Shipping zone not found');
      }

      return await ShippingZoneModel.delete(id);
    } catch (error) {
      logger.error(`Error in ShippingZoneService.deleteShippingZone: ${error instanceof Error ? error.message : 'Unknown error'}`);
      if (error instanceof Error && (error.message.includes('Invalid') || error.message.includes('not found'))) {
        throw error;
      }
      throw new Error('Failed to delete shipping zone');
    }
  }

  /**
   * Get shipping zones by cantonal head status
   */
  static async getShippingZonesByCantonalHead(isCantonalHead: boolean): Promise<ShippingZone[]> {
    try {
      return await ShippingZoneModel.findByCantonalHead(isCantonalHead);
    } catch (error) {
      logger.error(`Error in ShippingZoneService.getShippingZonesByCantonalHead: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to retrieve shipping zones by cantonal head status');
    }
  }

  /**
   * Calculate shipping cost for delivery method
   */
  static async calculateShippingCost(deliveryMethod: 'pickup_store' | 'home_delivery', shippingZoneId?: number): Promise<number> {
    try {
      // If pickup, shipping is free
      if (deliveryMethod === 'pickup_store') {
        return 0;
      }

      // For home delivery, we need a shipping zone
      if (!shippingZoneId) {
        throw new Error('Shipping zone is required for home delivery');
      }

      const shippingZone = await ShippingZoneModel.findById(shippingZoneId);
      if (!shippingZone) {
        throw new Error('Invalid shipping zone');
      }

      return Number(shippingZone.price);
    } catch (error) {
      logger.error(`Error in ShippingZoneService.calculateShippingCost: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}