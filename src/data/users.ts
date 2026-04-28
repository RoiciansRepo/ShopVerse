// ============================================================
// ShopVerse Demo Store - Sample User Accounts
// ============================================================

import { User, Order } from '../types';

export const defaultUsers: User[] = [
  {
    id: 'admin-001',
    email: 'admin@shopverse.com',
    password: 'Admin123!', // DEFECT #24: Passwords stored in plain text
    firstName: 'Sarah',
    lastName: 'Admin',
    role: 'admin',
    phone: '555-0100',
    address: {
      street: '100 Admin Street',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      country: 'United States',
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user-001',
    email: 'john@example.com',
    password: 'Password1',
    firstName: 'John',
    lastName: 'Doe',
    role: 'customer',
    phone: '555-0101',
    address: {
      street: '123 Main Street',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      country: 'United States',
    },
    createdAt: '2024-01-15T10:00:00.000Z',
  },
];

export const sampleOrders: Order[] = [
  {
    id: 'ORD-2024-001',
    userId: 'user-001',
    items: [
      {
        product: {
          id: 2,
          name: 'Wireless Noise-Cancelling Headphones',
          description: 'Premium wireless headphones',
          price: 249.99,
          originalPrice: 329.99,
          category: 'Electronics',
          brand: 'SoundWave',
          rating: 4.7,
          reviewCount: 342,
          stock: 28,
          images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=400&fit=crop'],
          tags: ['headphones'],
          featured: true,
          sku: 'SWH-002',
        },
        quantity: 1,
      },
    ],
    subtotal: 249.99,
    tax: 20.62,
    shipping: 0,
    discount: 0,
    total: 270.61,
    status: 'delivered',
    shippingAddress: {
      street: '123 Main Street',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      country: 'United States',
    },
    paymentMethod: 'Credit Card (**** 4242)',
    createdAt: '2024-02-10T14:30:00.000Z',
    updatedAt: '2024-02-14T09:00:00.000Z',
  },
  {
    id: 'ORD-2024-002',
    userId: 'user-001',
    items: [
      {
        product: {
          id: 6,
          name: 'Yoga Mat Premium',
          description: 'Non-slip yoga mat',
          price: 49.99,
          originalPrice: 69.99,
          category: 'Sports',
          brand: 'ZenFit',
          rating: 4.4,
          reviewCount: 178,
          stock: 55,
          images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&h=400&fit=crop'],
          tags: ['yoga'],
          featured: false,
          sku: 'ZFM-006',
        },
        quantity: 2,
      },
    ],
    subtotal: 99.98,
    tax: 8.24,
    shipping: 9.99,
    discount: 10,
    total: 108.21,
    status: 'shipped',
    shippingAddress: {
      street: '123 Main Street',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      country: 'United States',
    },
    paymentMethod: 'PayPal',
    couponCode: 'SAVE10',
    createdAt: '2024-03-05T09:15:00.000Z',
    updatedAt: '2024-03-07T11:30:00.000Z',
  },
];
