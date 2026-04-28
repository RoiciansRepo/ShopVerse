// ============================================================
// ShopVerse Demo Store - Order Confirmation Page
// ============================================================

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Truck, Home, ArrowRight } from 'lucide-react';
import { Order } from '../types';
import { getOrders, formatPrice, formatDate } from '../utils';

const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const orders = getOrders();
    const found = orders.find((o) => o.id === orderId);
    setOrder(found || null);
  }, [orderId]);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Order not found.</p>
        <Link to="/" className="text-primary-600 hover:underline text-sm mt-2 inline-block">Go home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-500" />
        </div>
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">Order Confirmed!</h1>
        <p className="text-gray-500">Thank you for your purchase. Your order is being processed.</p>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Order Details</h2>
          <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-500 mb-1">Order ID</p>
          <p className="font-mono font-bold text-gray-900 text-lg">{order.id}</p>
        </div>

        {/* Status Timeline */}
        <div className="flex items-center justify-between mb-6">
          {[
            { icon: CheckCircle, label: 'Confirmed', done: true },
            { icon: Package, label: 'Processing', done: order.status !== 'pending' },
            { icon: Truck, label: 'Shipped', done: ['shipped', 'delivered'].includes(order.status) },
            { icon: Home, label: 'Delivered', done: order.status === 'delivered' },
          ].map(({ icon: Icon, label, done }, i, arr) => (
            <div key={label} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-green-500' : 'bg-gray-200'}`}>
                  <Icon className={`w-4 h-4 ${done ? 'text-white' : 'text-gray-400'}`} />
                </div>
                <p className="text-xs mt-1 text-gray-500">{label}</p>
              </div>
              {i < arr.length - 1 && (
                <div className={`h-0.5 w-8 sm:w-12 mx-1 ${done ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Items */}
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Items Ordered</h3>
        <div className="space-y-3 mb-5">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img
                src={item.product.images[0]}
                alt={item.product.name}
                className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold flex-shrink-0">{formatPrice(item.product.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Tax</span><span>{formatPrice(order.tax)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : formatPrice(order.shipping)}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t pt-2">
            <span>Total</span>
            <span className="text-primary-600">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Shipping Address</h3>
        <p className="text-sm text-gray-600">
          {order.shippingAddress.street || '(No street address provided)'}<br />
          {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br />
          {order.shippingAddress.country}
        </p>
        <p className="text-sm text-gray-500 mt-2">Payment: {order.paymentMethod}</p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          to="/orders"
          className="flex-1 text-center border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors"
        >
          View All Orders
        </Link>
        <Link
          to="/products"
          className="flex-1 flex items-center justify-center space-x-2 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
