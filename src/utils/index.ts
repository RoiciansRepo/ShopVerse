// ============================================================
// ShopVerse Demo Store - Utility Functions
// ============================================================

import { Order } from '../types';
import { sampleOrders } from '../data/users';

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(dateString));
};

// ----------------------------------------------------------------
// DEFECT #8: Tax calculation bug — applies to full subtotal without
// considering that digital/exempt goods shouldn't be taxed.
// Also the tax rate should be 8.25% but it uses 8.5%
// ----------------------------------------------------------------
export const calculateTax = (subtotal: number): number => {
  // BUG: Tax rate is 8.5% instead of the displayed 8.25%
  return Math.round(subtotal * 0.085 * 100) / 100;
};

// ----------------------------------------------------------------
// DEFECT #9: Shipping threshold bug — $100.00 order still charges
// shipping (should be free at exactly $100)
// ----------------------------------------------------------------
export const calculateShipping = (subtotal: number): number => {
  // BUG: Uses strict > instead of >= so $100 order still pays shipping
  if (subtotal > 100) return 0;
  if (subtotal > 50) return 5.99;
  return 9.99;
};

export const calculateDiscount = (subtotal: number, coupon: { discount: number; type: string } | null): number => {
  if (!coupon) return 0;
  if (coupon.type === 'percentage') {
    return Math.round(subtotal * (coupon.discount / 100) * 100) / 100;
  }
  return coupon.discount;
};

// ----------------------------------------------------------------
// DEFECT #10: Order total calculation has rounding error
// Total = subtotal - discount + tax + shipping (wrong order of ops)
// Should be: (subtotal - discount) + tax(subtotal - discount) + shipping
// ----------------------------------------------------------------
export const calculateTotal = (
  subtotal: number,
  discount: number,
  tax: number,
  shipping: number
): number => {
  // BUG: Tax is calculated on original subtotal, not after discount
  return Math.round((subtotal - discount + tax + shipping) * 100) / 100;
};

// Orders persistence
export const getOrders = (userId?: string): Order[] => {
  const stored = localStorage.getItem('shopverse_orders');
  const orders: Order[] = stored ? JSON.parse(stored) : sampleOrders;
  return userId ? orders.filter((o) => o.userId === userId) : orders;
};

export const saveOrder = (order: Order): void => {
  const orders = getOrders();
  const updated = [order, ...orders];
  localStorage.setItem('shopverse_orders', JSON.stringify(updated));
};

export const getAllOrders = (): Order[] => {
  return getOrders();
};

export const updateOrderStatus = (orderId: string, status: Order['status']): void => {
  const orders = getOrders();
  const updated = orders.map((o) =>
    o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
  );
  localStorage.setItem('shopverse_orders', JSON.stringify(updated));
};

export const generateOrderId = (): string => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `ORD-${year}-${random}`;
};

export const getStatusColor = (status: Order['status']): string => {
  const colors: Record<Order['status'], string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

// Products persistence (for admin CRUD)
import { products as defaultProducts } from '../data/products';
import { Product } from '../types';

export const getProducts = (): Product[] => {
  const stored = localStorage.getItem('shopverse_products');
  return stored ? JSON.parse(stored) : defaultProducts;
};

export const saveProducts = (products: Product[]): void => {
  localStorage.setItem('shopverse_products', JSON.stringify(products));
};
