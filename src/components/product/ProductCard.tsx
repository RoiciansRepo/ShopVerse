// ============================================================
// ShopVerse Demo Store - Product Card Component
// DEFECT #13: Rating stars display incorrect value (rounds down always, shows 3 stars for 3.9 rating)
// DEFECT #14: "Out of stock" badge is missing on listing but shows on detail page
// ============================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
}

const ProductCard: React.FC<ProductCardProps> = ({ product, viewMode = 'grid' }) => {
  const { addToCart } = useCart();

  // DEFECT #13: Uses Math.floor instead of Math.round for star display
  const displayStars = Math.floor(product.rating); // BUG: 4.9 shows as 4 stars

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:shadow-md transition-shadow">
        <Link to={`/products/${product.id}`} className="flex-shrink-0">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-28 h-28 object-cover rounded-lg"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-primary-600 font-medium uppercase tracking-wide mb-1">{product.category}</p>
              <Link to={`/products/${product.id}`}>
                <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1">
                  {product.name}
                </h3>
              </Link>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
              <div className="flex items-center mt-2 space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < displayStars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                  />
                ))}
                <span className="text-xs text-gray-500 ml-1">({product.reviewCount})</span>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</p>
              {product.originalPrice && (
                <p className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</p>
              )}
              {/* DEFECT #14: No out-of-stock badge in list view */}
              <button
                onClick={() => addToCart(product)}
                className="mt-2 bg-primary-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-1"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 group flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        {/* DEFECT #14: Out of stock badge intentionally missing from grid card */}
        <button
          className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur-sm rounded-full text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Add to wishlist"
        >
          <Heart className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-primary-600 font-medium uppercase tracking-wide mb-1">{product.category}</p>
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-2 text-sm leading-snug mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Stars - DEFECT #13 */}
        <div className="flex items-center space-x-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i < displayStars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
            />
          ))}
          <span className="text-xs text-gray-500">({product.reviewCount})</span>
        </div>

        <div className="mt-auto">
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</p>
              {product.originalPrice && (
                <p className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</p>
              )}
            </div>
            <span className="text-xs text-gray-500">
              {product.stock > 0 ? `${product.stock} left` : ''}
            </span>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2 ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
