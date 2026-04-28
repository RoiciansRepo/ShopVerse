// ============================================================
// ShopVerse Demo Store - Home Page
// ============================================================

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, Truck, RefreshCw, Headphones, TrendingUp, Tag } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { getProducts } from '../utils';
import { Product } from '../types';

const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);

  useEffect(() => {
    const allProducts = getProducts();
    setFeaturedProducts(allProducts.filter((p) => p.featured).slice(0, 4));
    setBestSellers(
      [...allProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4)
    );
  }, []);

  const categories = [
    { name: 'Electronics', icon: '💻', color: 'bg-blue-50 border-blue-200', count: 10 },
    { name: 'Furniture', icon: '🪑', color: 'bg-amber-50 border-amber-200', count: 3 },
    { name: 'Sports', icon: '🏃', color: 'bg-green-50 border-green-200', count: 6 },
    { name: 'Kitchen', icon: '🍳', color: 'bg-orange-50 border-orange-200', count: 5 },
    { name: 'Accessories', icon: '🎒', color: 'bg-purple-50 border-purple-200', count: 3 },
    { name: 'Home', icon: '🏠', color: 'bg-pink-50 border-pink-200', count: 3 },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 bg-white/10 rounded-full px-4 py-1.5 mb-6">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">New Arrivals This Week</span>
              </div>
              <h1 className="font-display text-4xl lg:text-5xl font-bold leading-tight mb-6">
                Your One-Stop Shop for Everything You Need
              </h1>
              <p className="text-primary-100 text-lg mb-8 leading-relaxed">
                Discover thousands of products across electronics, sports, kitchen, and more.
                Fast shipping, easy returns, and unbeatable prices.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center space-x-2 bg-white text-primary-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-primary-50 transition-colors"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/products?featured=true"
                  className="inline-flex items-center justify-center space-x-2 border-2 border-white/30 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-white/10 transition-colors"
                >
                  <Tag className="w-4 h-4" />
                  <span>View Deals</span>
                </Link>
              </div>
              {/* Coupon hint */}
              <div className="mt-6 inline-flex items-center space-x-2 bg-white/10 rounded-lg px-4 py-2">
                <Tag className="w-4 h-4 text-yellow-300" />
                <span className="text-sm">Use code <strong className="text-yellow-300">SAVE10</strong> for 10% off your first order</span>
              </div>
            </div>
            <div className="hidden lg:grid grid-cols-2 gap-4">
              {featuredProducts.slice(0, 4).map((product, i) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className={`bg-white/10 backdrop-blur-sm rounded-2xl overflow-hidden hover:bg-white/15 transition-colors ${i === 0 ? 'col-span-2 h-40' : 'h-36'}`}
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover opacity-80"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders over $100' },
              { icon: RefreshCw, title: '30-Day Returns', desc: 'Easy hassle-free returns' },
              { icon: Shield, title: 'Secure Payment', desc: '256-bit SSL encryption' },
              { icon: Headphones, title: '24/7 Support', desc: 'Always here to help' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-gray-900">Shop by Category</h2>
          <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1">
            <span>All categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${cat.name}`}
              className={`${cat.color} border rounded-xl p-4 text-center hover:shadow-md transition-all duration-200 hover:-translate-y-0.5`}
            >
              <div className="text-3xl mb-2">{cat.icon}</div>
              <p className="text-sm font-semibold text-gray-800">{cat.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{cat.count} products</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-gray-900">Featured Products</h2>
            <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1">
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 lg:p-12 text-white text-center">
          <h2 className="font-display text-3xl font-bold mb-3">Limited Time Offer</h2>
          <p className="text-primary-100 mb-6 text-lg">
            Get 25% off your entire order. Use code{' '}
            <strong className="text-yellow-300">SUMMER25</strong> at checkout.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center space-x-2 bg-white text-primary-700 px-8 py-3 rounded-xl font-semibold hover:bg-primary-50 transition-colors"
          >
            <span>Shop the Sale</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <h2 className="font-display text-2xl font-bold text-gray-900">Best Sellers</h2>
              <span className="flex items-center space-x-1 text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">
                <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                <span>Top Rated</span>
              </span>
            </div>
            <Link to="/products?sortBy=reviews" className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1">
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
