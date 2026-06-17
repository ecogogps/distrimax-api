import { ProductModel } from '../models/product.model';
import { ApiError } from '../middlewares/error.middleware';
import logger from '../utils/logger';
import { Cart, CartItem, CartSummary, calculateCartSummary, calculateItemSubtotal, applyPromotions } from '../utils/cart';
import { OrderService } from './order.service';

// In-memory cart storage
const carts: Map<number, Cart> = new Map();

export class CartService {
  /**
   * Get cart for a user
   */
  static async getCart(userId: number): Promise<Cart> {
    // Get existing cart or initialize a new one
    let cart = carts.get(userId);
    
    if (!cart) {
      cart = {
        user_id: userId,
        items: [],
        summary: {
          items_count: 0,
          subtotal: 0,
          tax: 0,
          shipping: 0,
          total: 0
        },
        updated_at: new Date()
      };
      carts.set(userId, cart);
    }
    
    return cart;
  }

  /**
   * Add item to cart
   */
  static async addItem(userId: number, productId: number, quantity: number): Promise<{
    item: CartItem;
    cart_summary: CartSummary;
  }> {
    try {
      // Validate product
      const product = await ProductModel.getById(productId);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      if (!product.is_active) {
        throw new ApiError(400, 'El producto no está disponible');
      }
      
      if (quantity <= 0) {
        throw new ApiError(400, 'La cantidad debe ser mayor que cero');
      }
      
      if (product.stock < quantity) {
        throw new ApiError(400, 'No hay suficiente stock disponible');
      }
      
      // Get or initialize cart
      const cart = await this.getCart(userId);
      
      // Check if product already exists in cart
      const existingItemIndex = cart.items.findIndex(item => item.product_id === productId);
      
      // Apply promotions to get the discounted price
      const { final_price, applied_promotions } = await applyPromotions(productId, product.price);
      
      if (existingItemIndex !== -1) {
        // Update existing item
        const newQuantity = cart.items[existingItemIndex].quantity + quantity;
        
        // Check stock again with the new total quantity
        if (product.stock < newQuantity) {
          throw new ApiError(400, 'No hay suficiente stock disponible');
        }
        
        // Update item
        cart.items[existingItemIndex].quantity = newQuantity;
        cart.items[existingItemIndex].subtotal = calculateItemSubtotal(final_price, newQuantity);
        cart.items[existingItemIndex].applied_promotions = applied_promotions;
        
        // Update cart summary
        cart.summary = calculateCartSummary(cart.items);
        cart.updated_at = new Date();
        
        return {
          item: cart.items[existingItemIndex],
          cart_summary: cart.summary
        };
      } else {
        // Create new item
        const newItem: CartItem = {
          product_id: product.id,
          quantity,
          price: final_price,
          original_price: product.price,
          name: product.name,
          image_url: product.image_url,
          sku: product.sku,
          subtotal: calculateItemSubtotal(final_price, quantity),
          applied_promotions
        };
        
        // Add item to cart
        cart.items.push(newItem);
        
        // Update cart summary
        cart.summary = calculateCartSummary(cart.items);
        cart.updated_at = new Date();
        
        return {
          item: newItem,
          cart_summary: cart.summary
        };
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error adding item to cart: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al añadir producto al carrito');
    }
  }

  /**
   * Update item quantity in cart
   */
  static async updateItemQuantity(userId: number, productId: number, quantity: number): Promise<{
    item: CartItem;
    cart_summary: CartSummary;
  }> {
    try {
      // Validate quantity
      if (quantity <= 0) {
        throw new ApiError(400, 'La cantidad debe ser mayor que cero');
      }
      
      // Get cart
      const cart = await this.getCart(userId);
      
      // Find item in cart
      const itemIndex = cart.items.findIndex(item => item.product_id === productId);
      
      if (itemIndex === -1) {
        throw new ApiError(404, 'Producto no encontrado en el carrito');
      }
      
      // Validate product
      const product = await ProductModel.getById(productId);
      
      if (!product) {
        throw new ApiError(404, 'Producto no encontrado');
      }
      
      if (!product.is_active) {
        throw new ApiError(400, 'El producto no está disponible');
      }
      
      if (product.stock < quantity) {
        throw new ApiError(400, 'No hay suficiente stock disponible');
      }
      
      // Apply promotions to get the discounted price
      const { final_price, applied_promotions } = await applyPromotions(productId, product.price);
      
      // Update item
      cart.items[itemIndex].quantity = quantity;
      cart.items[itemIndex].price = final_price;
      cart.items[itemIndex].original_price = product.price;
      cart.items[itemIndex].subtotal = calculateItemSubtotal(final_price, quantity);
      cart.items[itemIndex].applied_promotions = applied_promotions;
      
      // Update cart summary
      cart.summary = calculateCartSummary(cart.items);
      cart.updated_at = new Date();
      
      return {
        item: cart.items[itemIndex],
        cart_summary: cart.summary
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error updating item in cart: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al actualizar producto en el carrito');
    }
  }

  /**
   * Remove item from cart
   */
  static async removeItem(userId: number, productId: number): Promise<{
    cart_summary: CartSummary;
  }> {
    try {
      // Get cart
      const cart = await this.getCart(userId);
      
      // Remove item from cart
      const itemIndex = cart.items.findIndex(item => item.product_id === productId);
      
      if (itemIndex === -1) {
        throw new ApiError(404, 'Producto no encontrado en el carrito');
      }
      
      cart.items.splice(itemIndex, 1);
      
      // Update cart summary
      cart.summary = calculateCartSummary(cart.items);
      cart.updated_at = new Date();
      
      return {
        cart_summary: cart.summary
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error removing item from cart: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al eliminar producto del carrito');
    }
  }

  /**
   * Clear cart
   */
  static async clearCart(userId: number): Promise<void> {
    try {
      // Create a new empty cart
      const emptyCart: Cart = {
        user_id: userId,
        items: [],
        summary: {
          items_count: 0,
          subtotal: 0,
          tax: 0,
          shipping: 0,
          total: 0
        },
        updated_at: new Date()
      };
      
      // Replace the user's cart
      carts.set(userId, emptyCart);
    } catch (error) {
      logger.error(`Error clearing cart: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al vaciar el carrito');
    }
  }

  /**
   * Checkout cart
   */
  static async checkout(userId: number, checkoutData: {
    address_id: number;
    payment_method_id: number;
    notes?: string;
  }): Promise<{ order_id: number }> {
    try {
      // Get cart
      const cart = await this.getCart(userId);
      
      // Check if cart is empty
      if (!cart.items.length) {
        throw new ApiError(400, 'El carrito está vacío');
      }
      
      // Create order data
      const orderData = {
        address_id: checkoutData.address_id,
        payment_method_id: checkoutData.payment_method_id,
        items: cart.items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        notes: checkoutData.notes
      };
      
      // Create order
      const order = await OrderService.createOrder(userId, orderData);
      
      // Clear cart after successful checkout
      await this.clearCart(userId);
      
      return { order_id: order.id };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      logger.error(`Error checking out cart: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new ApiError(500, 'Error al procesar el pedido');
    }
  }
}
