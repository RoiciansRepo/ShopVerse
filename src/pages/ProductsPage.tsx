// ============================================================
// ShopVerse Demo Store - Products Listing Page
// DEFECT #17: Search on this page is case-sensitive
// DEFECT #18: Sort "Price: Low to High" actually sorts High to Low
// ============================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid, List, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import FilterPanel from '../components/product/FilterPanel';
import { FilterState, Product } from '../types';
import { getProducts } from '../utils';

const defaultFilters: FilterState = {
  category: '',
  minPrice: 0,
  maxPrice: 500,
  minRating: 0,
  inStock: false,
  sortBy: 'default',
};

const ProductsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    ...defaultFilters,
    category: searchParams.get('category') || '',
    sortBy: searchParams.get('sortBy') || 'default',
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    setAllProducts(getProducts());
  }, []);

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    setFilters((f) => ({ ...f, category: cat }));
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Category filter
    if (filters.category) {
      result = result.filter((p) => p.category === filters.category);
    }

    // Price filter
    result = result.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice
    );

    // Rating filter
    if (filters.minRating > 0) {
      result = result.filter((p) => p.rating >= filters.minRating);
    }

    // In stock filter
    if (filters.inStock) {
      result = result.filter((p) => p.stock > 0);
    }

    // Sort
    // DEFECT #18: "price-asc" actually sorts descending (wrong comparator)
    switch (filters.sortBy) {
      case 'price-asc':
        // BUG: b.price - a.price sorts descending, not ascending
        result.sort((a, b) => b.price - a.price);
        break;
      case 'price-desc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'reviews':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        result.sort((a, b) => b.id - a.id);
        break;
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [allProducts, filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">
            {filters.category || 'All Products'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{filteredProducts.length} products found</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Mobile filter toggle */}
          <button
            className="lg:hidden flex items-center space-x-2 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
          {/* View mode */}
          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filters */}
      {(filters.category || filters.inStock || filters.minRating > 0) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {filters.category && (
            <span className="inline-flex items-center space-x-1 bg-primary-50 text-primary-700 text-xs px-3 py-1 rounded-full">
              <span>{filters.category}</span>
              <button onClick={() => setFilters((f) => ({ ...f, category: '' }))}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {filters.inStock && (
            <span className="inline-flex items-center space-x-1 bg-green-50 text-green-700 text-xs px-3 py-1 rounded-full">
              <span>In Stock</span>
              <button onClick={() => setFilters((f) => ({ ...f, inStock: false }))}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {filters.minRating > 0 && (
            <span className="inline-flex items-center space-x-1 bg-yellow-50 text-yellow-700 text-xs px-3 py-1 rounded-full">
              <span>{filters.minRating}+ Stars</span>
              <button onClick={() => setFilters((f) => ({ ...f, minRating: 0 }))}>
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className={`hidden lg:block w-64 flex-shrink-0`}>
          <FilterPanel filters={filters} onFilterChange={setFilters} />
        </div>

        {/* Mobile Filter Overlay */}
        {showMobileFilters && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilters(false)} />
            <div className="relative ml-auto w-80 bg-white h-full overflow-y-auto p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <FilterPanel filters={filters} onFilterChange={(f) => { setFilters(f); }} />
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-full mt-4 bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Products */}
        <div className="flex-1 min-w-0">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your filters or search query.</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="list" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
