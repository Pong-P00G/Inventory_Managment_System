import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import { fetchProductById } from '../../store/slices/productSlice';
import { ArrowLeftIcon, ShoppingCartIcon, TagIcon } from '@heroicons/react/24/outline';

const ProductDetail = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { currentProduct, loading, error } = useSelector((state) => state.products);
    const [selectedImage, setSelectedImage] = useState(null);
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
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#9333ea"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><rect y="360" width="800" height="240" fill="#eef2ff" opacity="0.9"/><text x="400" y="310" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="140" font-weight="700" fill="#f8fafc">${initials || 'IM'}</text><text x="400" y="430" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="44" font-weight="600" fill="#334155">${safeLabel}</text></svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    };
    const resolveImageUrl = useCallback((path, label) => {
        if (!path) return null;
        if (path.startsWith('https://images.unsplash.com')) return placeholderImage(label);
        if (path.startsWith('http')) return path;
        if (path.startsWith('/')) return path;
        return `/${path}`;
    }, []);
    const sumStockQuantity = useCallback((stocks) => {
        if (!stocks || stocks.length === 0) return 0;
        return stocks.reduce((acc, s) => acc + (parseInt(s.quantity, 10) || 0), 0);
    }, []);
    const getVariantStock = useCallback((variant) => {
        const stockFromTable = sumStockQuantity(variant?.stocks);
        if ((variant?.stocks && variant.stocks.length > 0) || stockFromTable > 0) {
            return stockFromTable;
        }
        const fallback = parseInt(variant?.stock_quantity, 10);
        return Number.isFinite(fallback) ? fallback : 0;
    }, [sumStockQuantity]);
    const getProductStock = useCallback((product) => {
        if (product?.variants && product.variants.length > 0) {
            return product.variants.reduce((acc, v) => acc + getVariantStock(v), 0);
        }
        const stockFromTable = sumStockQuantity(product?.stocks);
        if ((product?.stocks && product.stocks.length > 0) || stockFromTable > 0) {
            return stockFromTable;
        }
        const fallback = parseInt(product?.stock_quantity, 10);
        return Number.isFinite(fallback) ? fallback : 0;
    }, [getVariantStock, sumStockQuantity]);

    useEffect(() => {
        dispatch(fetchProductById(id));
    }, [dispatch, id]);

    useEffect(() => {
        if (currentProduct) {
            setSelectedImage(resolveImageUrl(currentProduct.image_url, currentProduct.name));
        }
    }, [currentProduct, resolveImageUrl]);

    if (loading) {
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
            <div className="rounded-md bg-red-50 p-4 border border-red-200 text-center">
                <h3 className="text-sm font-medium text-red-800">Error loading product</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
        );
    }

    if (!currentProduct) {
        return (
            <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900">Product not found</h3>
                <Link to="/products" className="mt-4 inline-flex items-center text-indigo-600 hover:text-indigo-500">
                    <ArrowLeftIcon className="h-4 w-4 mr-1" /> Back to Products
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6">
                <Link
                    to="/products"
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <ArrowLeftIcon className="h-4 w-4 mr-1" />
                    Back to Products
                </Link>
            </div>

            <div className="card overflow-hidden">
                <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
                    {/* Image Section */}
                    <div className="p-8 border-b border-gray-200 lg:border-b-0 lg:border-r">
                        <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-100 mb-6 group">
                            {selectedImage ? (
                                <img
                                    src={selectedImage}
                                    alt={currentProduct.name}
                                    className="h-full w-full object-contain object-center group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-gray-400">
                                    <ShoppingCartIcon className="h-24 w-24 opacity-20" />
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Gallery */}
                        <div className="grid grid-cols-5 gap-4">
                            {currentProduct.image_url && (
                                <button
                                    onClick={() => setSelectedImage(resolveImageUrl(currentProduct.image_url, currentProduct.name))}
                                    className={`relative flex h-20 cursor-pointer items-center justify-center rounded-md bg-gray-50 text-sm font-medium uppercase text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring focus:ring-opacity-50 focus:ring-offset-4 ${selectedImage === resolveImageUrl(currentProduct.image_url, currentProduct.name) ? 'ring-2 ring-indigo-500 ring-offset-2' : 'ring-1 ring-gray-200'
                                        }`}
                                >
                                    <span className="sr-only">Main Image</span>
                                    <span className="absolute inset-0 overflow-hidden rounded-md">
                                        <img src={resolveImageUrl(currentProduct.image_url, currentProduct.name)} alt="" className="h-full w-full object-cover object-center" />
                                    </span>
                                </button>
                            )}
                            {currentProduct.images && currentProduct.images.map((img, idx) => (
                                <button
                                    key={img.id || idx}
                                    onClick={() => setSelectedImage(resolveImageUrl(img.image_url || img.image_path, currentProduct.name))}
                                    className={`relative flex h-20 cursor-pointer items-center justify-center rounded-md bg-gray-50 text-sm font-medium uppercase text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring focus:ring-opacity-50 focus:ring-offset-4 ${selectedImage === resolveImageUrl(img.image_url || img.image_path, currentProduct.name) ? 'ring-2 ring-indigo-500 ring-offset-2' : 'ring-1 ring-gray-200'
                                        }`}
                                >
                                    <span className="absolute inset-0 overflow-hidden rounded-md">
                                        <img src={resolveImageUrl(img.image_url || img.image_path, currentProduct.name)} alt="" className="h-full w-full object-cover object-center" />
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Details Section */}
                    <div className="p-8">
                        <div className="flex justify-between items-start gap-4">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-gray-900">{currentProduct.name}</h1>
                                <p className="mt-2 text-sm text-gray-500">SKU: {currentProduct.sku}</p>
                            </div>
                            <div className="flex max-w-xs flex-wrap justify-end gap-2">
                                {currentProduct.categories && currentProduct.categories.length > 0 ? (
                                    currentProduct.categories.map((category) => (
                                        <span
                                            key={category.id}
                                            className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10"
                                        >
                                            {category.name}
                                        </span>
                                    ))
                                ) : (
                                    <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600 ring-1 ring-inset ring-gray-200">
                                        Uncategorized
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="mt-6">
                            <h2 className="sr-only">Product Information</h2>
                            <p className="text-4xl tracking-tight text-gray-900">${parseFloat(currentProduct.price).toFixed(2)}</p>
                        </div>

                        <div className="mt-6">
                            <h3 className="sr-only">Description</h3>
                            <div className="space-y-6 text-base text-gray-700">
                                <p>{currentProduct.description || 'No description available.'}</p>
                            </div>
                        </div>

                        <div className="mt-8 border-t border-gray-200 pt-8">
                            <h3 className="text-sm font-medium text-gray-900">Stock Status</h3>
                            <div className="mt-4 flex items-center">
                                {(() => {
                                    const totalStock = getProductStock(currentProduct);
                                    const isLowStock = totalStock < (currentProduct.min_stock_level || 10);
                                    isLowStock;
                                    return (
                                        <>
                                            <div className={`h-2.5 w-2.5 rounded-full mr-2 ${totalStock > (currentProduct.min_stock_level || 10) ? 'bg-green-500' :
                                                totalStock > 0 ? 'bg-yellow-500' : 'bg-red-500'
                                                }`} />
                                            <span className="text-sm text-gray-600">
                                                {totalStock} units available
                                            </span>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                        {/* Variants Section */}
                        {currentProduct.variants && currentProduct.variants.length > 0 && (
                            <div className="mt-8 border-t border-gray-200 pt-8">
                                <h3 className="text-sm font-medium text-gray-900 mb-4">Product Variants</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {currentProduct.variants.map((variant) => (
                                        <div key={variant.id} className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm hover:border-indigo-500 transition-colors">
                                            {variant.image_url ? (
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <img className="h-10 w-10 rounded object-cover" src={resolveImageUrl(variant.image_url, variant.name)} alt="" />
                                                </div>
                                            ) : (
                                                <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
                                                    <TagIcon className="h-5 w-5 text-gray-400" />
                                                </div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {variant.name} {variant.color && `- ${variant.color}`}
                                                </p>
                                                <div className="flex justify-between items-center mt-1">
                                                    <p className="text-sm text-gray-500 truncate">
                                                        SKU: {variant.sku} | ${parseFloat(variant.price).toFixed(2)}
                                                    </p>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getVariantStock(variant) > 0
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        Stock: {getVariantStock(variant)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-10 flex gap-4">
                            <Link
                                to={`/products/${currentProduct.id}/edit`}
                                className="flex-1 btn-primary justify-center text-base py-3"
                            >
                                Edit Product
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
