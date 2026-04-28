// ============================================================
// ShopVerse Demo Store - Search Results Page
// DEFECT #17: Search is case-sensitive (searching "laptop" won't find "Laptop")
// DEFECT #21: Search doesn't look in product description, only name
// ============================================================

import React, { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import { getProducts } from '../utils';

const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const allProducts = getProducts();

  const results = useMemo(() => {
    if (!query.trim()) return [];

    // DEFECT #17: Case-sensitive search — doesn't use .toLowerCase()
    // DEFECT #21: Only searches product.name, not description or tags
    return allProducts.filter((p) =>
      p.name.includes(query)  // BUG: Should be p.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, allProducts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Search className="w-5 h-5 text-primary-600" />
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Search Results
          </h1>
        </div>
        {query && (
          <p className="text-gray-500">
            {results.length > 0
              ? `Showing ${results.length} result${results.length !== 1 ? 's' : ''} for `
              : 'No results found for '}
            <strong className="text-gray-900">"{query}"</strong>
          </p>
        )}
      </div>

      {!query.trim() ? (
        <div className="text-center py-20">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Enter a search term</h2>
          <p className="text-gray-500 text-sm">Use the search bar above to find products.</p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🔍</p>
          <h2 className="text-lg font-semibold text-gray-700 mb-2">No products found</h2>
          <p className="text-gray-500 text-sm mb-6">
            We couldn't find anything matching "{query}".
          </p>
          <div className="space-y-2 text-sm text-gray-500 mb-8">
            <p>Suggestions:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check your spelling</li>
              <li>Try different keywords</li>
              <li>Use more general terms</li>
            </ul>
          </div>
          <Link
            to="/products"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
