import pool from '../config/database';
import logger from '../utils/logger';
import { ApiError } from '../middlewares/error.middleware';

type Period = 'day' | 'week' | 'month' | 'year';

/**
 * Calculate date range based on period
 */
const getDateRange = (period: Period, startDate?: string, endDate?: string): { 
  start: string, 
  end: string, 
  previous_start: string, 
  previous_end: string 
} => {
  const now = new Date();
  let start = new Date();
  let end = new Date(now);
  
  // If custom date range is provided
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
    
    // Calculate previous period with same duration
    const duration = end.getTime() - start.getTime();
    const previousStart = new Date(start.getTime() - duration);
    const previousEnd = new Date(start.getTime() - 1); // 1ms before current start
    
    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
      previous_start: previousStart.toISOString().split('T')[0],
      previous_end: previousEnd.toISOString().split('T')[0]
    };
  }
  
  // Standard periods
  switch (period) {
    case 'day':
      start.setHours(0, 0, 0, 0);
      break;
    case 'week':
      const dayOfWeek = start.getDay();
      const diff = start.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust for Sunday
      start = new Date(start.setDate(diff));
      start.setHours(0, 0, 0, 0);
      break;
    case 'month':
      start = new Date(start.getFullYear(), start.getMonth(), 1);
      break;
    case 'year':
      start = new Date(start.getFullYear(), 0, 1);
      break;
  }
  
  // Calculate previous period
  let previousStart = new Date(start);
  let previousEnd = new Date(start);
  previousEnd.setDate(previousEnd.getDate() - 1);
  
  switch (period) {
    case 'day':
      previousStart.setDate(previousStart.getDate() - 1);
      break;
    case 'week':
      previousStart.setDate(previousStart.getDate() - 7);
      break;
    case 'month':
      previousStart.setMonth(previousStart.getMonth() - 1);
      break;
    case 'year':
      previousStart.setFullYear(previousStart.getFullYear() - 1);
      break;
  }
  
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
    previous_start: previousStart.toISOString().split('T')[0],
    previous_end: previousEnd.toISOString().split('T')[0]
  };
};

/**
 * Calculate percentage change between two values
 */
const calculateChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return parseFloat(((current - previous) / previous * 100).toFixed(2));
};

export class StatsService {
  /**
   * Get sales statistics
   */
  static async getSalesStats(
    period: Period = 'month',
    startDate?: string,
    endDate?: string
  ): Promise<any> {
    try {
      const dateRange = getDateRange(period, startDate, endDate);
      
      // Get current period total sales
      const [currentSales]: any = await pool.query(
        `SELECT 
          COALESCE(SUM(total), 0) as total_sales,
          COUNT(*) as total_orders
        FROM orders 
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      // Get previous period total sales
      const [previousSales]: any = await pool.query(
        `SELECT 
          COALESCE(SUM(total), 0) as total_sales
        FROM orders 
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.previous_start, dateRange.previous_end]
      );
      
      // Get sales by day for current period
      const [salesByDay]: any = await pool.query(
        `SELECT 
          DATE(created_at) as date,
          COALESCE(SUM(total), 0) as sales,
          COUNT(*) as orders
        FROM orders
        WHERE created_at BETWEEN ? AND ?
        GROUP BY DATE(created_at)
        ORDER BY date`,
        [dateRange.start, dateRange.end]
      );
      
      // Get sales by payment method
      const [salesByPaymentMethod]: any = await pool.query(
        `SELECT 
          pm.id as payment_method_id,
          pm.name as payment_method,
          COALESCE(SUM(o.total), 0) as total
        FROM orders o
        JOIN payment_methods pm ON o.payment_method_id = pm.id
        WHERE o.created_at BETWEEN ? AND ?
        GROUP BY pm.id, pm.name
        ORDER BY total DESC`,
        [dateRange.start, dateRange.end]
      );
      
      // Calculate payment method percentages
      const totalSales = currentSales[0].total_sales || 0;
      const paymentMethodsWithPercentage = salesByPaymentMethod.map((method: any) => ({
        ...method,
        percentage: totalSales > 0 ? parseFloat((method.total / totalSales * 100).toFixed(2)) : 0
      }));
      
      // Get top selling days of the week
      const [topSellingDays]: any = await pool.query(
        `SELECT 
          DAYNAME(created_at) as day,
          COALESCE(SUM(total), 0) as sales,
          COUNT(*) as orders
        FROM orders
        WHERE created_at BETWEEN ? AND ?
        GROUP BY DAYNAME(created_at)
        ORDER BY sales DESC`,
        [dateRange.start, dateRange.end]
      );
      
      const totalOrders = currentSales[0].total_orders || 0;
      const averageOrderValue = totalOrders > 0 
        ? parseFloat((totalSales / totalOrders).toFixed(2)) 
        : 0;
      
      const previousPeriodSales = previousSales[0].total_sales || 0;
      const changePercentage = calculateChange(totalSales, previousPeriodSales);
      
      return {
        total_sales: totalSales,
        total_orders: totalOrders,
        average_order_value: averageOrderValue,
        period: period,
        comparison: {
          previous_period: previousPeriodSales,
          change_percentage: changePercentage
        },
        sales_by_day: salesByDay,
        sales_by_payment_method: paymentMethodsWithPercentage,
        top_selling_days: topSellingDays
      };
    } catch (error) {
      logger.error(`Error getting sales stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get product statistics
   */
  static async getProductStats(
    period: Period = 'month',
    limit: number = 10,
    categoryId?: number
  ): Promise<any> {
    try {
      const dateRange = getDateRange(period);
      
      // Get total products and stock information
      const [productInfo]: any = await pool.query(
        `SELECT 
          COUNT(*) as total_products,
          SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as products_out_of_stock,
          SUM(CASE WHEN stock > 0 AND stock <= 10 THEN 1 ELSE 0 END) as products_low_stock
        FROM products
        ${categoryId ? 'WHERE category_id = ?' : ''}`,
        categoryId ? [categoryId] : []
      );
      
      // Base query for product sales
      let topProductsQuery = `
        SELECT 
          p.id,
          p.name,
          p.sku,
          p.image_url,
          SUM(od.quantity) as units_sold,
          SUM(od.subtotal) as revenue
        FROM order_details od
        JOIN products p ON od.product_id = p.id
        JOIN orders o ON od.order_id = o.id
        WHERE o.created_at BETWEEN ? AND ?
      `;
      
      // Add category filter if provided
      if (categoryId) {
        topProductsQuery += ' AND p.category_id = ?';
      }
      
      // Complete the query with grouping and ordering
      topProductsQuery += `
        GROUP BY p.id, p.name, p.sku, p.image_url
        ORDER BY units_sold DESC
        LIMIT ?
      `;
      
      // Get top selling products
      const [topSellingProducts]: any = await pool.query(
        topProductsQuery,
        categoryId 
          ? [dateRange.start, dateRange.end, categoryId, limit]
          : [dateRange.start, dateRange.end, limit]
      );
      
      // Get lowest selling products
      const [lowestSellingProducts]: any = await pool.query(
        topProductsQuery.replace('ORDER BY units_sold DESC', 'ORDER BY units_sold ASC'),
        categoryId 
          ? [dateRange.start, dateRange.end, categoryId, limit]
          : [dateRange.start, dateRange.end, limit]
      );
      
      // Get top categories
      const [topCategories]: any = await pool.query(
        `SELECT 
          c.id,
          c.name,
          SUM(od.quantity) as units_sold,
          SUM(od.subtotal) as revenue
        FROM order_details od
        JOIN products p ON od.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        JOIN orders o ON od.order_id = o.id
        WHERE o.created_at BETWEEN ? AND ?
        GROUP BY c.id, c.name
        ORDER BY revenue DESC
        LIMIT ?`,
        [dateRange.start, dateRange.end, limit]
      );
      
      return {
        total_products: productInfo[0].total_products,
        products_out_of_stock: productInfo[0].products_out_of_stock,
        products_low_stock: productInfo[0].products_low_stock,
        top_selling_products: topSellingProducts,
        lowest_selling_products: lowestSellingProducts,
        top_categories: topCategories
      };
    } catch (error) {
      logger.error(`Error getting product stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get customer statistics
   */
  static async getCustomerStats(
    period: Period = 'month',
    limit: number = 10
  ): Promise<any> {
    try {
      const dateRange = getDateRange(period);
      
      // Get total customers and new customers in period
      const [customerInfo]: any = await pool.query(
        `SELECT 
          (SELECT COUNT(*) FROM users WHERE role_id = 3) as total_customers,
          COUNT(*) as new_customers
        FROM users 
        WHERE role_id = 3 AND created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      // Get active customers (placed at least one order in period)
      const [activeCustomers]: any = await pool.query(
        `SELECT COUNT(DISTINCT user_id) as active_customers
         FROM orders
         WHERE created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      // Get new customers in previous period for comparison
      const [previousPeriodCustomers]: any = await pool.query(
        `SELECT COUNT(*) as new_customers
         FROM users
         WHERE role_id = 3 AND created_at BETWEEN ? AND ?`,
        [dateRange.previous_start, dateRange.previous_end]
      );
      
      // Get top customers by spend
      const [topCustomers]: any = await pool.query(
        `SELECT 
          u.id,
          u.first_name,
          u.last_name,
          u.email,
          COUNT(o.id) as orders_count,
          SUM(o.total) as total_spent,
          MAX(o.created_at) as last_order
        FROM users u
        JOIN orders o ON u.id = o.user_id
        WHERE o.created_at BETWEEN ? AND ?
        GROUP BY u.id, u.first_name, u.last_name, u.email
        ORDER BY total_spent DESC
        LIMIT ?`,
        [dateRange.start, dateRange.end, limit]
      );
      
      // Get customer retention info
      const [returningCustomers]: any = await pool.query(
        `SELECT COUNT(DISTINCT user_id) as count
         FROM orders o1
         WHERE EXISTS (
           SELECT 1 FROM orders o2
           WHERE o2.user_id = o1.user_id
           AND o2.created_at < ?
         )
         AND o1.created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.start, dateRange.end]
      );
      
      // Get average orders per customer
      const [avgOrders]: any = await pool.query(
        `SELECT AVG(order_count) as avg_orders
         FROM (
           SELECT user_id, COUNT(*) as order_count
           FROM orders
           GROUP BY user_id
         ) as user_orders`
      );
      
      // Get customer acquisition by day
      const [customersByDay]: any = await pool.query(
        `SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM users
        WHERE role_id = 3 AND created_at BETWEEN ? AND ?
        GROUP BY DATE(created_at)
        ORDER BY date`,
        [dateRange.start, dateRange.end]
      );
      
      const previousPeriodNewCustomers = previousPeriodCustomers[0].new_customers || 0;
      const currentPeriodNewCustomers = customerInfo[0].new_customers || 0;
      const changePercentage = calculateChange(currentPeriodNewCustomers, previousPeriodNewCustomers);
      
      const totalCustomers = customerInfo[0].total_customers || 0;
      const returnCustomerCount = returningCustomers[0].count || 0;
      const returningRate = totalCustomers > 0 
        ? parseFloat((returnCustomerCount / totalCustomers * 100).toFixed(2))
        : 0;
      
      return {
        total_customers: totalCustomers,
        new_customers: currentPeriodNewCustomers,
        active_customers: activeCustomers[0].active_customers || 0,
        comparison: {
          previous_period_new_customers: previousPeriodNewCustomers,
          change_percentage: changePercentage
        },
        top_customers: topCustomers,
        customer_retention: {
          returning_customers: returnCustomerCount,
          returning_rate: returningRate,
          average_orders_per_customer: parseFloat(avgOrders[0].avg_orders.toFixed(1)) || 0
        },
        customer_acquisition: {
          by_day: customersByDay
        }
      };
    } catch (error) {
      logger.error(`Error getting customer stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get overview statistics for dashboard
   */
  static async getOverview(period: Period = 'week'): Promise<any> {
    try {
      const dateRange = getDateRange(period);
      
      // Get sales overview
      const [salesData]: any = await pool.query(
        `SELECT 
          COALESCE(SUM(total), 0) as total_sales
        FROM orders
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      const [previousSalesData]: any = await pool.query(
        `SELECT 
          COALESCE(SUM(total), 0) as total_sales
        FROM orders
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.previous_start, dateRange.previous_end]
      );
      
      // Get orders overview
      const [ordersData]: any = await pool.query(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status_id = 1 THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status_id = 4 THEN 1 ELSE 0 END) as delivered,
          SUM(CASE WHEN status_id = 5 THEN 1 ELSE 0 END) as cancelled
        FROM orders
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      const [previousOrdersData]: any = await pool.query(
        `SELECT 
          COUNT(*) as total
        FROM orders
        WHERE created_at BETWEEN ? AND ?`,
        [dateRange.previous_start, dateRange.previous_end]
      );
      
      // Get new customers
      const [customersData]: any = await pool.query(
        `SELECT 
          COUNT(*) as new_customers
        FROM users
        WHERE role_id = 3 AND created_at BETWEEN ? AND ?`,
        [dateRange.start, dateRange.end]
      );
      
      const [previousCustomersData]: any = await pool.query(
        `SELECT 
          COUNT(*) as new_customers
        FROM users
        WHERE role_id = 3 AND created_at BETWEEN ? AND ?`,
        [dateRange.previous_start, dateRange.previous_end]
      );
      
      // Get product stock information
      const [productData]: any = await pool.query(
        `SELECT 
          SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as out_of_stock,
          SUM(CASE WHEN stock > 0 AND stock <= 10 THEN 1 ELSE 0 END) as low_stock
        FROM products`
      );
      
      // Get recent orders
      const [recentOrders]: any = await pool.query(
        `SELECT 
          o.id,
          o.total,
          o.created_at,
          u.id as user_id,
          u.first_name,
          u.last_name,
          s.id as status_id,
          s.name as status_name
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN order_statuses s ON o.status_id = s.id
        ORDER BY o.created_at DESC
        LIMIT 5`
      );
      
      // Format recent orders
      const formattedRecentOrders = recentOrders.map((order: any) => ({
        id: order.id,
        total: order.total,
        user: {
          id: order.user_id,
          first_name: order.first_name,
          last_name: order.last_name
        },
        status: {
          id: order.status_id,
          name: order.status_name
        },
        created_at: order.created_at
      }));
      
      // Get top selling products
      const [topProducts]: any = await pool.query(
        `SELECT 
          p.id,
          p.name,
          p.image_url,
          SUM(od.quantity) as units_sold
        FROM order_details od
        JOIN products p ON od.product_id = p.id
        JOIN orders o ON od.order_id = o.id
        WHERE o.created_at BETWEEN ? AND ?
        GROUP BY p.id, p.name, p.image_url
        ORDER BY units_sold DESC
        LIMIT 5`,
        [dateRange.start, dateRange.end]
      );
      
      const salesChange = calculateChange(
        salesData[0].total_sales,
        previousSalesData[0].total_sales
      );
      
      const ordersChange = calculateChange(
        ordersData[0].total,
        previousOrdersData[0].total
      );
      
      const customersChange = calculateChange(
        customersData[0].new_customers,
        previousCustomersData[0].new_customers
      );
      
      return {
        period,
        sales: {
          total: salesData[0].total_sales,
          comparison: {
            previous_period: previousSalesData[0].total_sales,
            change_percentage: salesChange
          }
        },
        orders: {
          total: ordersData[0].total,
          pending: ordersData[0].pending,
          delivered: ordersData[0].delivered,
          cancelled: ordersData[0].cancelled,
          comparison: {
            previous_period: previousOrdersData[0].total,
            change_percentage: ordersChange
          }
        },
        customers: {
          new: customersData[0].new_customers,
          comparison: {
            previous_period: previousCustomersData[0].new_customers,
            change_percentage: customersChange
          }
        },
        products: {
          out_of_stock: productData[0].out_of_stock,
          low_stock: productData[0].low_stock
        },
        recent_orders: formattedRecentOrders,
        top_selling_products: topProducts
      };
    } catch (error) {
      logger.error(`Error getting overview stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}
