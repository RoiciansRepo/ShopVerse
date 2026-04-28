// ============================================================
// ShopVerse Demo Store - User Profile Page
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Save, MapPin, Phone, Mail, Edit2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  const [form, setForm] = useState({
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    phone: currentUser.phone || '',
    street: currentUser.address?.street || '',
    city: currentUser.address?.city || '',
    state: currentUser.address?.state || '',
    zip: currentUser.address?.zip || '',
    country: currentUser.address?.country || 'United States',
  });

  const handleSave = () => {
    updateProfile({
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
      address: {
        street: form.street,
        city: form.city,
        state: form.state,
        zip: form.zip,
        country: form.country,
      },
    });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputClass = (disabled: boolean) =>
    `w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${
      disabled
        ? 'bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed'
        : 'border-gray-300 focus:ring-2 focus:ring-primary-500'
    }`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-bold text-gray-900">My Profile</h1>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center space-x-2 border border-gray-300 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Edit2 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(false)}
              className="border border-gray-300 rounded-xl px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 bg-primary-600 text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-primary-700"
            >
              <Save className="w-4 h-4" />
              <span>{saved ? 'Saved!' : 'Save Changes'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Avatar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 flex items-center space-x-5">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
          <span className="font-display font-bold text-primary-700 text-2xl">
            {currentUser.firstName[0]}{currentUser.lastName[0]}
          </span>
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-lg">{currentUser.firstName} {currentUser.lastName}</p>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Mail className="w-3.5 h-3.5" />
            <span>{currentUser.email}</span>
          </div>
          <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
            currentUser.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {currentUser.role === 'admin' ? '👑 Admin' : '👤 Customer'}
          </span>
        </div>
      </div>

      {/* Personal Info */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-5 flex items-center space-x-2">
          <User className="w-4 h-4 text-primary-600" />
          <span>Personal Information</span>
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
            <input
              type="text"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              disabled={!editing}
              className={inputClass(!editing)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
            <input
              type="text"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              disabled={!editing}
              className={inputClass(!editing)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="text" value={currentUser.email} disabled className={inputClass(true)} />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center space-x-1">
              <Phone className="w-3.5 h-3.5" />
              <span>Phone</span>
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              disabled={!editing}
              placeholder="555-0100"
              className={inputClass(!editing)}
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-5 flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-primary-600" />
          <span>Default Shipping Address</span>
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
            <input
              type="text"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              disabled={!editing}
              placeholder="123 Main Street"
              className={inputClass(!editing)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                disabled={!editing}
                placeholder="Austin"
                className={inputClass(!editing)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                disabled={!editing}
                placeholder="TX"
                className={inputClass(!editing)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
              <input
                type="text"
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
                disabled={!editing}
                placeholder="78701"
                className={inputClass(!editing)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                disabled={!editing}
                className={inputClass(!editing)}
              >
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// Order History Page
// ============================================================

import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { getOrders, formatPrice, formatDate, getStatusColor } from '../utils';

export const OrderHistoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  const orders = getOrders(currentUser.role === 'admin' ? undefined : currentUser.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 mb-8">
        {currentUser.role === 'admin' ? 'All Orders' : 'Order History'}
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">No orders yet</h2>
          <p className="text-gray-500 text-sm mb-6">Your orders will appear here after you make a purchase.</p>
          <Link
            to="/products"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-semibold text-gray-900">{order.id}</p>
                  <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-1">
                {order.items.slice(0, 4).map((item, i) => (
                  <div key={i} className="flex-shrink-0 relative">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-14 h-14 object-cover rounded-lg"
                    />
                    {item.quantity > 1 && (
                      <span className="absolute -top-1 -right-1 bg-gray-700 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                        {item.quantity}
                      </span>
                    )}
                  </div>
                ))}
                {order.items.length > 4 && (
                  <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500 font-medium flex-shrink-0">
                    +{order.items.length - 4}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-sm border-t border-gray-100 pt-3">
                <div className="text-gray-500">
                  {order.items.length} item{order.items.length !== 1 ? 's' : ''} · {order.paymentMethod}
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-bold text-gray-900">{formatPrice(order.total)}</span>
                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className="flex items-center text-primary-600 hover:text-primary-700 text-xs font-medium"
                  >
                    View details <ChevronRight className="w-3 h-3 ml-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
