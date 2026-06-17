import { ProductModel } from '../models/product.model';
import { PromotionModel } from '../models/promotion.model';
import { ProductPromotionModel } from '../models/product-promotion.model';

export interface CartItem {
  product_id: number;
  quantity: number;
  price: number;
  original_price: number;
  name: string;
  image_url?: string;
  sku: string;
  subtotal: number;
  applied_promotions?: {
    id: number;
    name: string;
    discount_amount?: number;
    discount_percentage?: number;
  }[];
}

export interface CartSummary {
  items_count: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

export interface Cart {
  user_id: number;
  items: CartItem[];
  summary: CartSummary;
  updated_at: Date;
}

/**
 * Calculate cart summary
 */
export const calculateCartSummary = (items: CartItem[]): CartSummary => {
  const itemsCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.subtotal, 0);
  
  // Calculate tax (e.g., 19%)
  const taxRate = 0.19;
  const tax = parseFloat((subtotal * taxRate).toFixed(2));
  
  // Calculate shipping (for now, fixed at 0 or free shipping)
  const shipping = 0;
  
  // Calculate total
  const total = parseFloat((subtotal + tax + shipping).toFixed(2));
  
  return {
    items_count: itemsCount,
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax,
    shipping,
    total
  };
};

/**
 * Calculate item subtotal with quantity
 */
export const calculateItemSubtotal = (price: number, quantity: number): number => {
  return parseFloat((price * quantity).toFixed(2));
};

/**
 * Apply promotions to a product
 */
export const applyPromotions = async (productId: number, price: number): Promise<{ 
  final_price: number; 
  applied_promotions: { id: number; name: string; discount_amount?: number; discount_percentage?: number; }[] 
}> => {
  try {
    // Get all active promotions for this product
    const promotions = await ProductPromotionModel.getPromotionsByProduct(productId);
    
    if (!promotions || promotions.length === 0) {
      return { final_price: price, applied_promotions: [] };
    }
    
    // Find the promotion with the best discount
    let bestDiscount = 0;
    let finalPrice = price;
    let appliedPromotions: { id: number; name: string; discount_amount?: number; discount_percentage?: number; }[] = [];
    
    for (const promotion of promotions) {
      let discountedPrice = price;
      
      if (promotion.discount_percentage) {
        discountedPrice = price - (price * (promotion.discount_percentage / 100));
      } else if (promotion.discount_amount) {
        discountedPrice = price - promotion.discount_amount;
      }
      
      // Ensure price doesn't go below 0
      discountedPrice = Math.max(0, discountedPrice);
      
      const discount = price - discountedPrice;
      
      if (discount > bestDiscount) {
        bestDiscount = discount;
        finalPrice = discountedPrice;
        appliedPromotions = [{
          id: promotion.id,
          name: promotion.name,
          discount_amount: promotion.discount_amount,
          discount_percentage: promotion.discount_percentage
        }];
      }
    }
    
    return {
      final_price: parseFloat(finalPrice.toFixed(2)),
      applied_promotions: appliedPromotions
    };
  } catch (error) {
    // If there's an error applying promotions, return the original price
    return { final_price: price, applied_promotions: [] };
  }
};
