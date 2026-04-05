import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchProducts, deleteProduct } from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MagnifyingGlassIcon,
  CubeIcon
} from '@heroicons/react/24/outline';
import { usePermission } from '../../hooks/usePermission';
import PageSizeSelector from '../common/PageSizeSelector';

const ProductList = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, loading, error, pagination } = useSelector((state) => state.products);
  const { items: categories } = useSelector((state) => state.categories);
  const [expandedProductIds, setExpandedProductIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [perPage, setPerPage] = useState(15);
  const canCreate = usePermission('products', 'create');
  const canUpdate = usePermission('products', 'update');
  const canDelete = usePermission('products', 'delete');

  const placeholderImage = (label) => {
    const safeLabel = label || 'Product';
    const initials = safeLabel
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#9333ea"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><rect y="120" width="200" height="80" fill="#eef2ff" opacity="0.9"/><text x="100" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="64" font-weight="700" fill="#f8fafc">${initials || 'IM'}</text><text x="100" y="156" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" fill="#334155">${safeLabel}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  const resolveImageUrl = (url, label) => {
    if (!url) return null;
    if (url.startsWith('https://images.unsplash.com')) return placeholderImage(label);
    return url;
  };

  const getPrimaryProductImage = (product) => {
    if (!product) return null;
    const primaryImage = product.images?.find((image) => image.is_primary) || product.images?.[0];
    return primaryImage?.image_url || primaryImage?.image_path || product.image_url || null;
  };

  const sumStockQuantity = (stocks) => {
    if (!stocks || stocks.length === 0) return 0;
    return stocks.reduce((acc, s) => acc + (parseInt(s.quantity, 10) || 0), 0);
  };

  const getVariantStock = (variant) => {
    const stockFromTable = sumStockQuantity(variant?.stocks);
    if ((variant?.stocks && variant.stocks.length > 0) || stockFromTable > 0) {
      return stockFromTable;
    }
    const fallback = parseInt(variant?.stock_quantity, 10);
    return Number.isFinite(fallback) ? fallback : 0;
  };

  const getProductStock = (product) => {
    if (product?.variants && product.variants.length > 0) {
      return product.variants.reduce((acc, v) => acc + getVariantStock(v), 0);
    }
    const stockFromTable = sumStockQuantity(product?.stocks);
    if ((product?.stocks && product.stocks.length > 0) || stockFromTable > 0) {
      return stockFromTable;
    }
    const fallback = parseInt(product?.stock_quantity, 10);
    return Number.isFinite(fallback) ? fallback : 0;
  };

  const loadProducts = useCallback((page = 1) => {
    const params = { page, per_page: perPage };
    if (searchTerm.trim()) params.search = searchTerm.trim();
    if (selectedCategory) params.category_id = selectedCategory;
    dispatch(fetchProducts(params));
  }, [dispatch, perPage, searchTerm, selectedCategory]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  useEffect(() => {
    const searchFromUrl = searchParams.get('search') || '';
    setSearchTerm(searchFromUrl);
  }, [searchParams]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await dispatch(deleteProduct(id));
      loadProducts(pagination.current_page);
    }
  };

  const toggleProduct = (id) => {
    const newExpanded = new Set(expandedProductIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedProductIds(newExpanded);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.last_page) return;
    loadProducts(page);
  };

  const handlePerPageChange = (newSize) => {
    setPerPage(newSize);
  };

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-b-2 border-indigo-600 animate-spin"></div>
          <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-t-2 border-indigo-600 animate-spin" style={{ animationDirection: 'reverse' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4 border border-red-200">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading products</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage your inventory, prices, and variants.
          </p>
        </div>
        {canCreate && (
          <div className="mt-4 sm:mt-0">
            <Link
              to="/products/create"
              className="btn-primary"
            >
              <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
              Add Product
            </Link>
          </div>
        )}
      </div>

      <div className="card">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search products by name or SKU..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-64">
            <select
              className="input-field"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-50 border-b border-gray-200">
              <tr>
                <th scope="col" className="w-10 px-6 py-4"></th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Product</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">SKU</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Categories</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock</th>
                <th scope="col" className="relative px-6 py-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center mb-3">
                        <CubeIcon className="h-8 w-8 text-indigo-600" />
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-1">No products found</h3>
                      <p className="text-sm text-gray-500">Try adjusting your search or add a new product.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((product) => (
                  <React.Fragment key={product.id}>
                    <tr className={`transition-all duration-200 ${expandedProductIds.has(product.id) ? 'bg-indigo-50/30' : 'hover:bg-gray-50/50'}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleProduct(product.id)}
                          className="text-gray-400 hover:text-indigo-600 focus:outline-none transition-colors p-1 rounded-full hover:bg-gray-100"
                        >
                          {expandedProductIds.has(product.id) ? (
                            <ChevronUpIcon className="h-5 w-5" />
                          ) : (
                            <ChevronDownIcon className="h-5 w-5" />
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {(() => {
                            const productImage = getPrimaryProductImage(product);
                            return (
                              <div className="flex-shrink-0">
                                {productImage ? (
                                  <img
                                    className="h-14 w-14 rounded-2xl object-cover ring-1 ring-gray-200 shadow-sm"
                                    src={resolveImageUrl(productImage, product.name)}
                                    alt={product.name}
                                  />
                                ) : (
                                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center ring-1 ring-indigo-100 shadow-sm">
                                    <CubeIcon className="h-6 w-6 text-indigo-600" />
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900 truncate max-w-xs">{product.name}</div>
                            {product.variants && product.variants.length > 0 && (
                              <div className="text-xs text-indigo-600 font-medium mt-0.5">
                                {product.variants.length} variant{product.variants.length !== 1 ? 's' : ''}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs text-gray-600 font-mono bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200 font-medium">{product.sku}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 ring-1 ring-purple-200/50 capitalize shadow-sm">
                          {product.type || 'solid'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {product.categories && product.categories.length > 0 ? (
                            product.categories.map(cat => (
                              <span key={cat.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 ring-1 ring-blue-200/50">
                                {cat.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400 text-xs italic">Uncategorized</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 ring-1 ring-green-200/50 shadow-sm">
                          ${Number(product.price).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        {(() => {
                          const totalStock = getProductStock(product);
                          const isLowStock = totalStock < (product.min_stock_level || 10);
                          return (
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ring-1 ring-inset shadow-sm ${isLowStock
                              ? 'bg-red-50 text-red-700 ring-red-200/50'
                              : 'bg-green-50 text-green-700 ring-green-200/50'
                              }`}>
                              {totalStock} units
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          {canUpdate && (
                            <Link
                              to={`/products/${product.id}/edit`}
                              className="p-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-all duration-200 border border-transparent hover:border-indigo-200 group/btn"
                              title="Edit"
                            >
                              <PencilSquareIcon className="h-5 w-5 group-hover/btn:scale-110 transition-transform" />
                            </Link>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 border border-transparent hover:border-red-200 group/btn"
                              title="Delete"
                            >
                              <TrashIcon className="h-5 w-5 group-hover/btn:scale-110 transition-transform" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedProductIds.has(product.id) && product.variants && product.variants.length > 0 && (
                      <tr className="bg-indigo-50/20">
                        <td colSpan="8" className="px-6 py-4">
                          <div className="rounded-xl border border-indigo-200 bg-white overflow-hidden ml-10 shadow-sm hover:shadow-md transition-shadow">
                            <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-200 text-xs font-semibold text-indigo-700 uppercase tracking-wider flex items-center">
                              <CubeIcon className="w-4 h-4 mr-2" />
                              Variants ({product.variants.length})
                            </div>
                            <div className="overflow-x-auto">
                              <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50/50">
                                  <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Image</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">SKU</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Name/Color</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Price</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Discount</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Stock</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                  {product.variants.map((variant) => (
                                    <tr key={variant.id} className="hover:bg-indigo-50/30 transition-colors">
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        {variant.image_url ? (
                                          <img src={resolveImageUrl(variant.image_url, variant.name)} alt={variant.name} className="h-8 w-8 rounded object-cover border border-gray-200 shadow-sm" />
                                        ) : (
                                          <div className="h-8 w-8 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400 border border-gray-200">
                                            -
                                          </div>
                                        )}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-gray-600 font-medium">{variant.sku}</td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                                        {variant.name} <span className="text-gray-400">/</span> <span className="text-gray-600">{variant.color}</span>
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right font-semibold">
                                        ${Number(variant.price).toFixed(2)}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 text-right font-medium">
                                        {variant.discount_price ? `$${Number(variant.discount_price).toFixed(2)}` : '-'}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap text-sm text-right">
                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 ring-1 ring-blue-200/50">
                                          {getVariantStock(variant)}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-gray-600">
              {pagination.total > 0 ? (
                <>Showing {(pagination.current_page - 1) * perPage + 1}–{Math.min(pagination.current_page * perPage, pagination.total)} of {pagination.total} products</>
              ) : (
                'No products'
              )}
            </span>
            <PageSizeSelector value={perPage} onChange={handlePerPageChange} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page <= 1}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            {/* Page number buttons */}
            {Array.from({ length: Math.min(pagination.last_page, 5) }, (_, i) => {
              let page;
              if (pagination.last_page <= 5) {
                page = i + 1;
              } else if (pagination.current_page <= 3) {
                page = i + 1;
              } else if (pagination.current_page >= pagination.last_page - 2) {
                page = pagination.last_page - 4 + i;
              } else {
                page = pagination.current_page - 2 + i;
              }
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    page === pagination.current_page
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-gray-300 bg-white hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page >= pagination.last_page}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;
