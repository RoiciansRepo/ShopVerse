// ============================================================
// ShopVerse Demo Store - Checkout Page
// DEFECT #22: Checkout allows empty shipping address submission
// DEFECT #23: Payment form accepts any card number (no Luhn check)
// DEFECT #25: Order confirmation doesn't clear cart on back navigation
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, Check, Lock, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  formatPrice, calculateTax, calculateShipping,
  calculateDiscount, calculateTotal, generateOrderId, saveOrder
} from '../utils';
import { Address, Order } from '../types';

type Step = 'shipping' | 'payment' | 'review';

const CheckoutPage: React.FC = () => {
  const { items, subtotal, appliedCoupon, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('shipping');
  const [processing, setProcessing] = useState(false);

  const [shipping, setShippingAddr] = useState<Address>({
    street: currentUser?.address?.street || '',
    city: currentUser?.address?.city || '',
    state: currentUser?.address?.state || '',
    zip: currentUser?.address?.zip || '',
    country: currentUser?.address?.country || 'United States',
  });
  const [shippingErrors, setShippingErrors] = useState<Partial<Address>>({});

  const [payment, setPayment] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    method: 'credit-card',
  });
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});

  const discount = calculateDiscount(subtotal, appliedCoupon);
  const tax = calculateTax(subtotal); // DEFECT #8
  const shippingCost = calculateShipping(subtotal); // DEFECT #9
  const total = calculateTotal(subtotal, discount, tax, shippingCost);

  // ----------------------------------------------------------------
  // DEFECT #22: Shipping validation is incomplete — allows blank street
  // ----------------------------------------------------------------
  const validateShipping = (): boolean => {
    const errors: Partial<Address> = {};
    // DEFECT #22: No validation on 'street' field
    if (!shipping.city.trim()) errors.city = 'City is required';
    if (!shipping.state.trim()) errors.state = 'State is required';
    if (!shipping.zip.trim()) errors.zip = 'ZIP code is required';
    setShippingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ----------------------------------------------------------------
  // DEFECT #23: Payment accepts any card number including "1234 1234 1234 1234"
  // ----------------------------------------------------------------
  const validatePayment = (): boolean => {
    if (payment.method === 'paypal') return true;
    const errors: Record<string, string> = {};
    if (!payment.cardName.trim()) errors.cardName = 'Cardholder name is required';
    // DEFECT #23: Only checks length >= 16, no Luhn algorithm
    if (payment.cardNumber.replace(/\s/g, '').length < 16) {
      errors.cardNumber = 'Enter a valid 16-digit card number';
    }
    if (!payment.expiry) errors.expiry = 'Expiry date is required';
    if (payment.cvv.length < 3) errors.cvv = 'Enter a valid CVV';
    setPaymentErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleShippingNext = () => {
    if (validateShipping()) setStep('payment');
  };

  const handlePaymentNext = () => {
    if (validatePayment()) setStep('review');
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1800)); // simulate processing

    const order: Order = {
      id: generateOrderId(),
      userId: currentUser?.id || 'guest',
      items,
      subtotal,
      tax,
      shipping: shippingCost,
      discount,
      total,
      status: 'processing',
      shippingAddress: shipping,
      paymentMethod:
        payment.method === 'paypal'
          ? 'PayPal'
          : `Credit Card (**** ${payment.cardNumber.slice(-4)})`,
      couponCode: appliedCoupon?.code,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveOrder(order);
    clearCart();
    navigate(`/order-confirmation/${order.id}`);
  };

  const steps: { key: Step; label: string }[] = [
    { key: 'shipping', label: 'Shipping' },
    { key: 'payment', label: 'Payment' },
    { key: 'review', label: 'Review' },
  ];
  const stepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                i < stepIndex ? 'bg-green-500 text-white'
                : i === stepIndex ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-500'
              }`}>
                {i < stepIndex ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`ml-2 text-sm font-medium ${i === stepIndex ? 'text-primary-600' : 'text-gray-500'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <ChevronRight className="w-4 h-4 text-gray-300 mx-3" />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          {/* SHIPPING */}
          {step === 'shipping' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-lg text-gray-900 mb-5 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-primary-600" />
                <span>Shipping Address</span>
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                    {/* DEFECT #22: No required indicator, not validated */}
                  </label>
                  <input
                    type="text"
                    value={shipping.street}
                    onChange={(e) => setShippingAddr({ ...shipping, street: e.target.value })}
                    placeholder="123 Main Street, Apt 4B"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  {/* DEFECT #22: No error shown for missing street */}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                    <input
                      type="text"
                      value={shipping.city}
                      onChange={(e) => setShippingAddr({ ...shipping, city: e.target.value })}
                      placeholder="San Francisco"
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${shippingErrors.city ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {shippingErrors.city && <p className="text-xs text-red-500 mt-1">{shippingErrors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                    <input
                      type="text"
                      value={shipping.state}
                      onChange={(e) => setShippingAddr({ ...shipping, state: e.target.value })}
                      placeholder="CA"
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${shippingErrors.state ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {shippingErrors.state && <p className="text-xs text-red-500 mt-1">{shippingErrors.state}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                    <input
                      type="text"
                      value={shipping.zip}
                      onChange={(e) => setShippingAddr({ ...shipping, zip: e.target.value })}
                      placeholder="94105"
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${shippingErrors.zip ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {shippingErrors.zip && <p className="text-xs text-red-500 mt-1">{shippingErrors.zip}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                    <select
                      value={shipping.country}
                      onChange={(e) => setShippingAddr({ ...shipping, country: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option>United States</option>
                      <option>Canada</option>
                      <option>United Kingdom</option>
                      <option>Australia</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleShippingNext}
                  className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* PAYMENT */}
          {step === 'payment' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-lg text-gray-900 mb-5 flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-primary-600" />
                <span>Payment Method</span>
              </h2>

              <div className="flex gap-4 mb-5">
                {[
                  { key: 'credit-card', label: '💳 Credit Card' },
                  { key: 'paypal', label: '🅿️ PayPal' },
                ].map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setPayment({ ...payment, method: m.key })}
                    className={`flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-colors ${
                      payment.method === m.key
                        ? 'border-primary-600 text-primary-600 bg-primary-50'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {payment.method === 'credit-card' && (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-green-700 flex items-center gap-2">
                    🔒 Your payment information is encrypted and secure.
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name *</label>
                    <input
                      type="text"
                      value={payment.cardName}
                      onChange={(e) => setPayment({ ...payment, cardName: e.target.value })}
                      placeholder="John Doe"
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${paymentErrors.cardName ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {paymentErrors.cardName && <p className="text-xs text-red-500 mt-1">{paymentErrors.cardName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Card Number *</label>
                    <input
                      type="text"
                      value={payment.cardNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                        setPayment({ ...payment, cardNumber: val.replace(/(.{4})/g, '$1 ').trim() });
                      }}
                      placeholder="1234 5678 9012 3456"
                      // DEFECT #23: Accepts any 16 digits including 1111 1111 1111 1111
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${paymentErrors.cardNumber ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {paymentErrors.cardNumber && <p className="text-xs text-red-500 mt-1">{paymentErrors.cardNumber}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
                      <input
                        type="month"
                        value={payment.expiry}
                        onChange={(e) => setPayment({ ...payment, expiry: e.target.value })}
                        className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${paymentErrors.expiry ? 'border-red-400' : 'border-gray-300'}`}
                      />
                      {paymentErrors.expiry && <p className="text-xs text-red-500 mt-1">{paymentErrors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CVV *</label>
                      <input
                        type="text"
                        value={payment.cvv}
                        onChange={(e) => setPayment({ ...payment, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        placeholder="123"
                        className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 ${paymentErrors.cvv ? 'border-red-400' : 'border-gray-300'}`}
                      />
                      {paymentErrors.cvv && <p className="text-xs text-red-500 mt-1">{paymentErrors.cvv}</p>}
                    </div>
                  </div>
                </div>
              )}

              {payment.method === 'paypal' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                  <p className="text-blue-700 font-medium">You'll be redirected to PayPal to complete your payment securely.</p>
                  <p className="text-xs text-blue-500 mt-1">You will be returned to ShopVerse after payment confirmation.</p>
                </div>
              )}

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setStep('shipping')}
                  className="flex-1 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={handlePaymentNext}
                  className="flex-1 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* REVIEW */}
          {step === 'review' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-lg text-gray-900 mb-5">Review Your Order</h2>

              {/* Shipping summary */}
              <div className="mb-5 p-4 bg-gray-50 rounded-xl">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Ship to:</p>
                    <p className="text-sm text-gray-600">
                      {shipping.street || '(no street provided)'}, {shipping.city}, {shipping.state} {shipping.zip}
                    </p>
                  </div>
                  <button onClick={() => setStep('shipping')} className="text-xs text-primary-600 hover:underline">Edit</button>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-12 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('payment')}
                  className="flex-1 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={processing}
                  className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-70"
                >
                  {processing ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Processing...</span></>
                  ) : (
                    <><Lock className="w-4 h-4" /><span>Place Order</span></>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 h-fit">
          <h3 className="font-semibold text-gray-900 mb-4">Order Total</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between"><span className="text-gray-600">Tax</span><span>{formatPrice(tax)}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span></div>
            <div className="border-t pt-2 flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
