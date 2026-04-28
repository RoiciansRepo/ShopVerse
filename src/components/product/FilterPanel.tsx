// ============================================================
// ShopVerse Demo Store - Product Filter Component
// DEFECT #15: Filter "Reset" button resets UI state but not URL params
// DEFECT #16: Price range slider max value is hardcoded to 500 even though products go up to $1299
// ============================================================

import React from 'react';
import { Star, RotateCcw } from 'lucide-react';
import { FilterState } from '../../types';
import { categories } from '../../data/products';

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

const defaultFilters: FilterState = {
  category: '',
  minPrice: 0,
  maxPrice: 500, // DEFECT #16: hardcoded 500 misses products >$500
  minRating: 0,
  inStock: false,
  sortBy: 'default',
};

const FilterPanel: React.FC<FilterPanelProps> = ({ filters, onFilterChange }) => {
  const handleReset = () => {
    // DEFECT #15: Resets local state but doesn't clear URL query params
    onFilterChange(defaultFilters);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button
          onClick={handleReset}
          className="text-xs text-primary-600 hover:text-primary-700 flex items-center space-x-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Category</h4>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="category"
              value=""
              checked={filters.category === ''}
              onChange={() => onFilterChange({ ...filters, category: '' })}
              className="mr-2 text-primary-600"
            />
            <span className="text-sm text-gray-600">All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="category"
                value={cat}
                checked={filters.category === cat}
                onChange={() => onFilterChange({ ...filters, category: cat })}
                className="mr-2 text-primary-600"
              />
              <span className="text-sm text-gray-600">{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range - DEFECT #16 */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Price Range</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>${filters.minPrice}</span>
            {/* DEFECT #16: Shows $500 max even though products cost up to $1,299 */}
            <span>${filters.maxPrice}</span>
          </div>
          <input
            type="range"
            min={0}
            max={500}  // DEFECT #16: Should be 1500
            value={filters.maxPrice}
            onChange={(e) => onFilterChange({ ...filters, maxPrice: Number(e.target.value) })}
            className="w-full accent-primary-600"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(e) => onFilterChange({ ...filters, minPrice: Number(e.target.value) })}
              className="w-1/2 border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(e) => onFilterChange({ ...filters, maxPrice: Number(e.target.value) })}
              className="w-1/2 border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Minimum Rating</h4>
        <div className="space-y-2">
          {[0, 3, 4, 4.5].map((rating) => (
            <label key={rating} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={filters.minRating === rating}
                onChange={() => onFilterChange({ ...filters, minRating: rating })}
                className="mr-2 text-primary-600"
              />
              <span className="flex items-center text-sm text-gray-600">
                {rating === 0 ? (
                  'Any Rating'
                ) : (
                  <>
                    {[...Array(Math.floor(rating))].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    ))}
                    <span className="ml-1">& Up</span>
                  </>
                )}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* In Stock */}
      <div>
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => onFilterChange({ ...filters, inStock: e.target.checked })}
            className="mr-2 text-primary-600 rounded"
          />
          <span className="text-sm text-gray-700 font-medium">In Stock Only</span>
        </label>
      </div>

      {/* Sort By */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Sort By</h4>
        <select
          value={filters.sortBy}
          onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value })}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="default">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="reviews">Most Reviewed</option>
          <option value="newest">Newest</option>
        </select>
      </div>
    </div>
  );
};

export default FilterPanel;
