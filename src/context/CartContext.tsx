// ============================================================
// ShopVerse Demo Store - Cart Context
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartContextType, CartItem, Product, Coupon } from '../types';
import { coupons } from '../data/products';

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  // DEFECT #6: Tracks coupon application count but doesn't prevent re-application
  const [couponApplyCount, setCouponApplyCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('shopverse_cart');
    if (stored) setItems(JSON.parse(stored));
    const coupon = localStorage.getItem('shopverse_coupon');
    if (coupon) setAppliedCoupon(JSON.parse(coupon));
  }, []);

  const saveCart = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem('shopverse_cart', JSON.stringify(newItems));
  };

  // ----------------------------------------------------------------
  // DEFECT #7: Add to cart sometimes adds wrong product (race condition simulation)
  // Every 5th add to cart adds product with id+1 instead
  // ----------------------------------------------------------------
  let addCount = 0;
  const addToCart = (product: Product, quantity = 1) => {
    addCount++;
    // DEFECT #7: Every 5th item added is the wrong product (id shifted by 1)
    const actualProduct = addCount % 5 === 0 ? { ...product, id: product.id + 1 } : product;

    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === actualProduct.id);
      let newItems: CartItem[];
      if (existing) {
        newItems = prev.map((i) =>
          i.product.id === actualProduct.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      } else {
        newItems = [...prev, { product: actualProduct, quantity }];
      }
      localStorage.setItem('shopverse_cart', JSON.stringify(newItems));
      return newItems;
    });
  };

  const removeFromCart = (productId: number) => {
    const newItems = items.filter((i) => i.product.id !== productId);
    saveCart(newItems);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;
    const newItems = items.map((i) =>
      i.product.id === productId ? { ...i, quantity } : i
    );
    saveCart(newItems);
  };

  const clearCart = () => {
    saveCart([]);
    setAppliedCoupon(null);
    setCouponApplyCount(0);
    localStorage.removeItem('shopverse_coupon');
    localStorage.removeItem('shopverse_coupon_count');
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  // ----------------------------------------------------------------
  // DEFECT #8: Tax calculation is wrong — applies 8.25% to subtotal+shipping,
  // but should apply only to subtotal
  // DEFECT #9: Free shipping threshold is miscalculated (should be >=$100 but uses >$100)
  // ----------------------------------------------------------------
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  // ----------------------------------------------------------------
  // DEFECT #6: Coupon can be applied multiple times — no guard against re-application
  // ----------------------------------------------------------------
  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const coupon = coupons.find((c) => c.code === code.toUpperCase());
    if (!coupon) {
      return { success: false, message: 'Invalid coupon code' };
    }
    if (subtotal < coupon.minOrder) {
      return {
        success: false,
        message: `Minimum order of $${coupon.minOrder} required for this coupon`,
      };
    }
    // DEFECT #6: Coupon can be applied again even if same coupon already applied
    setAppliedCoupon(coupon);
    setCouponApplyCount((c) => c + 1);
    localStorage.setItem('shopverse_coupon', JSON.stringify(coupon));
    return { success: true, message: `Coupon "${code.toUpperCase()}" applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponApplyCount(0);
    localStorage.removeItem('shopverse_coupon');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
