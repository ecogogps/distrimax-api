import { AddressModel, Address } from '../models/address.model';
import { UserModel } from '../models/user.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';

interface AddressCreateData {
  address: string;
  location: string;
  reference?: string;
  is_default?: boolean;
}

interface AddressUpdateData {
  address?: string;
  location?: string;
  reference?: string;
  is_default?: boolean;
}

export class AddressService {
  /**
   * Get all addresses for a user
   */
  static async getAllAddresses(userId: number): Promise<Address[]> {
    try {
      // Check if user exists
      const user = await UserModel.getById(userId);
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      return await AddressModel.getAllByUserId(userId);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting addresses: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener direcciones');
    }
  }

  /**
   * Get address by ID
   */
  static async getAddressById(addressId: number, userId: number): Promise<Address> {
    try {
      const address = await AddressModel.getById(addressId);
      
      if (!address) {
        throw new ApiError(404, 'Dirección no encontrada');
      }
      
      // Check if address belongs to the user
      if (address.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para ver esta dirección');
      }
      
      return address;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error getting address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al obtener dirección');
    }
  }

  /**
   * Create a new address
   */
  static async createAddress(userId: number, addressData: AddressCreateData): Promise<Address> {
    try {
      // Check if user exists
      const user = await UserModel.getById(userId);
      if (!user) {
        throw new ApiError(404, 'Usuario no encontrado');
      }
      
      // Validate required fields
      if (!addressData.address) {
        throw new ApiError(400, 'La dirección es requerida');
      }
      
      if (!addressData.location) {
        throw new ApiError(400, 'La ubicación es requerida');
      }
      
      // Create address
      const addressId = await AddressModel.create({
        ...addressData,
        user_id: userId,
        is_default: addressData.is_default || false
      });
      
      // Get the created address
      const address = await AddressModel.getById(addressId);
      
      if (!address) {
        throw new ApiError(500, 'Error al crear dirección');
      }
      
      return address;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error creating address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al crear dirección');
    }
  }

  /**
   * Update an address
   */
  static async updateAddress(addressId: number, userId: number, addressData: AddressUpdateData): Promise<Address> {
    try {
      // Check if address exists
      const address = await AddressModel.getById(addressId);
      
      if (!address) {
        throw new ApiError(404, 'Dirección no encontrada');
      }
      
      // Check if address belongs to the user
      if (address.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para modificar esta dirección');
      }
      
      // Update address
      const success = await AddressModel.update(addressId, addressData);
      
      if (!success) {
        throw new ApiError(500, 'Error al actualizar dirección');
      }
      
      // Get updated address
      const updatedAddress = await AddressModel.getById(addressId);
      
      if (!updatedAddress) {
        throw new ApiError(500, 'Error al obtener dirección actualizada');
      }
      
      return updatedAddress;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar dirección');
    }
  }

  /**
   * Delete an address
   */
  static async deleteAddress(addressId: number, userId: number): Promise<void> {
    try {
      // Check if address exists
      const address = await AddressModel.getById(addressId);
      
      if (!address) {
        throw new ApiError(404, 'Dirección no encontrada');
      }
      
      // Check if address belongs to the user
      if (address.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para eliminar esta dirección');
      }
      
      // Delete address
      const success = await AddressModel.delete(addressId);
      
      if (!success) {
        throw new ApiError(500, 'Error al eliminar dirección');
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error deleting address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al eliminar dirección');
    }
  }

  /**
   * Set an address as default
   */
  static async setDefaultAddress(addressId: number, userId: number): Promise<Address> {
    try {
      // Check if address exists
      const address = await AddressModel.getById(addressId);
      
      if (!address) {
        throw new ApiError(404, 'Dirección no encontrada');
      }
      
      // Check if address belongs to the user
      if (address.user_id !== userId) {
        throw new ApiError(403, 'No tiene permisos para modificar esta dirección');
      }
      
      // Set as default
      const success = await AddressModel.setDefault(addressId);
      
      if (!success) {
        throw new ApiError(500, 'Error al establecer dirección como predeterminada');
      }
      
      // Get updated address
      const updatedAddress = await AddressModel.getById(addressId);
      
      if (!updatedAddress) {
        throw new ApiError(500, 'Error al obtener dirección actualizada');
      }
      
      return updatedAddress;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error setting default address: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al establecer dirección como predeterminada');
    }
  }
}
