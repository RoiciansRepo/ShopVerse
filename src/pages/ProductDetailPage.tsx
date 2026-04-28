// ============================================================
// ShopVerse Demo Store - Product Detail Page
// DEFECT #19: Quantity input allows setting quantity above stock level
// DEFECT #20: Image gallery navigation skips first image
// ============================================================

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Star, Heart, Share2, ArrowLeft,
  Truck, Shield, RefreshCw, ChevronLeft, ChevronRight,
  Package, CheckCircle
} from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { getProducts, formatPrice } from '../utils';
import ProductCard from '../components/product/ProductCard';

const sampleReviews = [
  { id: '1', userName: 'Alex M.', rating: 5, comment: 'Absolutely love this product! Exceeded my expectations in every way. Fast shipping too.', createdAt: '2024-02-15' },
  { id: '2', userName: 'Sarah K.', rating: 4, comment: 'Great quality, arrived well packaged. Would buy again. Slight delay in shipping.', createdAt: '2024-01-28' },
  { id: '3', userName: 'Ryan T.', rating: 3, comment: 'Decent product for the price. Does what it says. Nothing extraordinary though.', createdAt: '2024-01-10' },
];

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'specs'>('description');

  useEffect(() => {
    const products = getProducts();
    const found = products.find((p) => p.id === Number(id));
    if (!found) { navigate('/products'); return; }
    setProduct(found);
    setSelectedImage(0);
    setRelated(products.filter((p) => p.category === found.category && p.id !== found.id).slice(0, 4));
  }, [id, navigate]);

  if (!product) return (
    <div className="flex items-center justify-center min-h-96">
      <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  );

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  // DEFECT #19: No upper bound check against product.stock
  const handleQuantityChange = (val: number) => {
    if (val < 1) return;
    // BUG: should also check val <= product.stock
    setQuantity(val);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  // DEFECT #20: Gallery prev button starts at index 1, skipping first image
  const prevImage = () => {
    // BUG: Should be Math.max(0, selectedImage - 1) but uses 1 as floor
    setSelectedImage(Math.max(1, selectedImage - 1));
  };
  const nextImage = () => {
    setSelectedImage(Math.min(product.images.length - 1, selectedImage + 1));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-primary-600">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-primary-600">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-1 text-sm text-gray-500 hover:text-primary-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div>
          <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-square mb-4">
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="bg-white text-gray-900 font-bold px-6 py-3 rounded-xl text-lg">Out of Stock</span>
              </div>
            )}
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                -{discount}% OFF
              </span>
            )}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2 shadow hover:bg-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2 shadow hover:bg-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex space-x-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-primary-600' : 'border-transparent'}`}
                >
                  <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <span className="text-sm text-primary-600 font-medium bg-primary-50 px-2 py-1 rounded-md">
              {product.category}
            </span>
            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <h1 className="font-display text-2xl lg:text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-gray-700">{product.rating}</span>
            <span className="text-sm text-gray-400">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-end space-x-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                <span className="text-sm bg-red-100 text-red-600 font-semibold px-2 py-0.5 rounded">
                  Save {formatPrice(product.originalPrice - product.price)}
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center space-x-2 mb-6">
            {product.stock > 0 ? (
              <span className="flex items-center text-sm text-green-600 font-medium">
                <CheckCircle className="w-4 h-4 mr-1" />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-sm text-red-600 font-medium">❌ Out of Stock</span>
            )}
          </div>

          {/* SKU & Brand */}
          <div className="grid grid-cols-2 gap-4 text-sm mb-6 bg-gray-50 rounded-xl p-4">
            <div>
              <span className="text-gray-500">Brand:</span>
              <span className="ml-1 font-medium text-gray-900">{product.brand}</span>
            </div>
            <div>
              <span className="text-gray-500">SKU:</span>
              <span className="ml-1 font-medium text-gray-900">{product.sku}</span>
            </div>
          </div>

          {/* Quantity + Add to Cart */}
          {product.stock > 0 && (
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(Number(e.target.value))}
                    className="w-16 text-center py-2 border-x border-gray-300 focus:outline-none text-sm"
                    min={1}
                    // DEFECT #19: No max attribute set
                  />
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    +
                  </button>
                </div>
                {/* DEFECT #19: No warning when quantity exceeds stock */}
              </div>
              <button
                onClick={handleAddToCart}
                className={`w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl font-semibold text-base transition-all ${
                  addedToCart
                    ? 'bg-green-500 text-white'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                {addedToCart ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, text: 'Free Shipping', sub: 'Over $100' },
              { icon: Shield, text: 'Secure', sub: 'SSL Protected' },
              { icon: RefreshCw, text: 'Returns', sub: '30-Day Policy' },
            ].map(({ icon: Icon, text, sub }) => (
              <div key={text} className="bg-gray-50 rounded-lg p-3">
                <Icon className="w-5 h-5 text-primary-600 mx-auto mb-1" />
                <p className="text-xs font-semibold text-gray-800">{text}</p>
                <p className="text-xs text-gray-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-12">
        <div className="border-b border-gray-200 mb-6">
          <div className="flex space-x-8">
            {(['description', 'reviews', 'specs'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-medium capitalize border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'reviews' ? `Reviews (${sampleReviews.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none">
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {sampleReviews.map((review) => (
              <div key={review.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{review.userName}</p>
                    <div className="flex items-center space-x-1 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{review.createdAt}</span>
                </div>
                <p className="text-sm text-gray-600">{review.comment}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                {[
                  ['Brand', product.brand],
                  ['SKU', product.sku],
                  ['Category', product.category],
                  ['Rating', `${product.rating} / 5.0`],
                  ['Reviews', product.reviewCount.toString()],
                  ['Stock', product.stock > 0 ? `${product.stock} units` : 'Out of Stock'],
                  ['Tags', product.tags.join(', ')],
                ].map(([key, value]) => (
                  <tr key={key}>
                    <td className="px-5 py-3 font-medium text-gray-700 bg-gray-50 w-1/3">{key}</td>
                    <td className="px-5 py-3 text-gray-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
