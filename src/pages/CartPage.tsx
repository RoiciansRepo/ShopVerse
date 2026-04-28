// ============================================================
// ShopVerse Demo Store - Cart Page
// DEFECT #8: Tax calculated on subtotal before discount is applied
// DEFECT #9: Free shipping requires strictly >$100, not >=$100
// DEFECT #6: Coupon can be applied multiple times
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  formatPrice, calculateTax, calculateShipping, calculateDiscount, calculateTotal
} from '../utils';

const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQuantity, appliedCoupon, applyCoupon, removeCoupon, subtotal } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [couponAppliedCount, setCouponAppliedCount] = useState(0); // tracks number of times coupon applied

  const discount = calculateDiscount(subtotal, appliedCoupon);
  // DEFECT #8: Tax is on full subtotal, not post-discount subtotal
  const tax = calculateTax(subtotal); // BUG: should be calculateTax(subtotal - discount)
  // DEFECT #9: Shipping threshold bug lives in calculateShipping
  const shipping = calculateShipping(subtotal);
  const total = calculateTotal(subtotal, discount, tax, shipping);

  const handleCoupon = () => {
    if (!couponInput.trim()) return;
    // DEFECT #6: No check if coupon is already applied — can apply same code again
    const result = applyCoupon(couponInput);
    setCouponMsg({ type: result.success ? 'success' : 'error', text: result.message });
    if (result.success) {
      setCouponAppliedCount((c) => c + 1);
      setCouponInput('');
    }
    setTimeout(() => setCouponMsg(null), 4000);
  };

  const handleCheckout = () => {
    if (!currentUser) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Add some products to get started.</p>
          <Link
            to="/products"
            className="inline-flex items-center space-x-2 bg-primary-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Start Shopping</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-8">
        Shopping Cart <span className="text-gray-400 font-normal text-lg">({items.length} item{items.length !== 1 ? 's' : ''})</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product.id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
              <Link to={`/products/${item.product.id}`} className="flex-shrink-0">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-primary-600 font-medium">{item.product.category}</p>
                    <Link to={`/products/${item.product.id}`}>
                      <h3 className="font-semibold text-gray-900 text-sm hover:text-primary-600 line-clamp-2">
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">SKU: {item.product.sku}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="flex-shrink-0 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="px-2.5 py-1.5 text-gray-500 hover:bg-gray-50 transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 py-1.5 text-sm font-medium border-x border-gray-200">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="px-2.5 py-1.5 text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatPrice(item.product.price * item.quantity)}</p>
                    {item.quantity > 1 && (
                      <p className="text-xs text-gray-400">{formatPrice(item.product.price)} each</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <Tag className="w-4 h-4 text-primary-600" />
              <span>Promo Code</span>
            </h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-green-700">{appliedCoupon.code}</p>
                  <p className="text-xs text-green-600">
                    {appliedCoupon.type === 'percentage'
                      ? `${appliedCoupon.discount}% off`
                      : `$${appliedCoupon.discount} off`}
                  </p>
                  {/* DEFECT #6: Count shows how many times coupon was applied */}
                  {couponAppliedCount > 1 && (
                    <p className="text-xs text-orange-500">Applied {couponAppliedCount} times</p>
                  )}
                </div>
                <button
                  onClick={() => { removeCoupon(); setCouponAppliedCount(0); }}
                  className="text-xs text-red-500 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCoupon()}
                    placeholder="Enter code (e.g. SAVE10)"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    onClick={handleCoupon}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-xs mt-2 ${couponMsg.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                    {couponMsg.text}
                  </p>
                )}
                <div className="mt-2 text-xs text-gray-400 space-y-0.5">
                  <p>Available codes: SAVE10, WELCOME20, FLAT15, SUMMER25</p>
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Tax (8.25%)
                  {/* DEFECT #8: actually 8.5% and calculated on pre-discount subtotal */}
                </span>
                <span className="font-medium">{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className={`font-medium ${shipping === 0 ? 'text-green-600' : ''}`}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              {/* DEFECT #9: shows "orders over $100" but actually requires strictly >$100 */}
              {shipping > 0 && (
                <p className="text-xs text-gray-400">
                  Add {formatPrice(100 - subtotal)} more for free shipping
                </p>
              )}
              <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full mt-5 bg-primary-600 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:bg-primary-700 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/products"
              className="block text-center text-sm text-primary-600 hover:text-primary-700 mt-3"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
