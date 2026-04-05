import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createProduct, updateProduct, fetchProductById, clearCurrentProduct } from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';
import { fetchSuppliers } from '../../store/slices/supplierSlice';
import { fetchWarehouses } from '../../store/slices/warehouseSlice';
import { showNotification } from '../../store/slices/uiSlice';
import {
  PlusIcon,
  TrashIcon,
  PhotoIcon,
  ArrowLeftIcon,
  CubeIcon,
  CurrencyDollarIcon,
  SwatchIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import InputGroup from '../common/InputGroup';
import SelectGroup from '../common/SelectGroup';
import TextAreaGroup from '../common/TextAreaGroup';
import MultiSelectGroup from '../common/MultiSelectGroup';

const isFileObject = (value) => value instanceof File;
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];
const IMAGE_ACCEPT_ATTR = '.jpg,.jpeg,.png,.gif,.webp,.svg';
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

const validateImageFile = (file) => {
  if (!file) return null;
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Please use JPG, PNG, GIF, WEBP, or SVG images only.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image size must be 2MB or less.';
  }
  return null;
};

const buildPlaceholderImage = (label) => {
  const safeLabel = label || 'Image';
  const initials = safeLabel
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs><rect width="160" height="120" rx="18" fill="url(#g)"/><text x="80" y="62" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#fff">${initials || 'IM'}</text><text x="80" y="92" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" fill="#e0e7ff">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const resolvePreviewUrl = (url, label) => url || buildPlaceholderImage(label);
const createUploadMediaItem = (file, index) => ({
  id: `upload-${Date.now()}-${index}-${file.name}`,
  kind: 'upload',
  file,
  previewUrl: URL.createObjectURL(file),
  label: file.name,
});

const ProductForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const { currentProduct } = useSelector((state) => state.products);
  const { items: categories } = useSelector((state) => state.categories);
  const { items: suppliers } = useSelector((state) => state.suppliers);
  const { items: warehouses } = useSelector((state) => state.warehouses);
  const { user } = useSelector((state) => state.auth);
  const isAuthorizedToAdjust = user?.role === 'admin' || user?.role === 'stocker';

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    type: 'solid',
    price: '',
    discount_price: '',
    cost_price: '',
    categories: [],
    supplier_id: '',
    min_stock_level: '',
    description: '',
  });

  // Add primaryImageIndex state to support setting a primary image for the product
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
  const [variants, setVariants] = useState([]);
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [initialStockWarehouse, setInitialStockWarehouse] = useState('');
  const [deletedImageIds, setDeletedImageIds] = useState([]);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchSuppliers());
    dispatch(fetchWarehouses());
    if (isEditMode) {
      dispatch(fetchProductById(id));
    }

    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, id, isEditMode]);

  useEffect(() => {
    if (isEditMode && currentProduct) {
      setDeletedImageIds([]);
      setFormData({
        name: currentProduct.name || '',
        sku: currentProduct.sku || '',
        type: currentProduct.type || 'solid',
        price: currentProduct.price || '',
        discount_price: currentProduct.discount_price || '',
        cost_price: currentProduct.cost_price || '',
        categories: currentProduct.categories ? currentProduct.categories.map(c => c.id) : [],
        supplier_id: currentProduct.supplier_id || '',
        min_stock_level: currentProduct.min_stock_level || '',
        description: currentProduct.description || '',
      });
      // Load variants if they exist
      if (currentProduct.variants) {
        setVariants(currentProduct.variants.map(v => ({
          ...v,
          color: v.color || '',
          discount_price: v.discount_price || '',
          image: null,
          mediaPreviewUrl: v.image_url || null,
        })));
      }
    }
  }, [currentProduct, isEditMode]);

  useEffect(() => {
    return () => {
      images.forEach((image) => {
        if (image.previewUrl) {
          URL.revokeObjectURL(image.previewUrl);
        }
      });
    };
  }, [images]);

  const existingMediaItems = useMemo(() => {
    if (!currentProduct) return [];

    const savedItems = (currentProduct.images || []).map((image, index) => ({
      id: `existing-${image.id || index}`,
      kind: 'existing',
      imageId: image.id,
      url: image.image_url || image.image_path,
      previewUrl: resolvePreviewUrl(image.image_url || image.image_path, currentProduct.name),
      label: image.image_name || `Media ${index + 1}`,
      isPrimary: Boolean(image.is_primary),
    }));

    if (savedItems.length > 0) {
      return savedItems;
    }

    if (currentProduct.image_url) {
      return [{
        id: 'existing-main-image',
        kind: 'existing',
        url: currentProduct.image_url,
        previewUrl: resolvePreviewUrl(currentProduct.image_url, currentProduct.name),
        label: currentProduct.name || 'Main image',
        isPrimary: true,
      }];
    }

    return [];
  }, [currentProduct]);

  const visibleExistingMediaItems = useMemo(
    () => existingMediaItems.filter((item) => !item.imageId || !deletedImageIds.includes(item.imageId)),
    [deletedImageIds, existingMediaItems]
  );
  const mediaItems = useMemo(() => [...visibleExistingMediaItems, ...images], [visibleExistingMediaItems, images]);
  const totalVariantStock = useMemo(
    () => variants.reduce((acc, variant) => acc + (parseInt(variant.stock_quantity, 10) || 0), 0),
    [variants]
  );

  const assignMediaToVariant = (variantIndex, mediaItem) => {
    if (!mediaItem) return;

    setVariants((prev) => prev.map((variant, index) => {
      if (index !== variantIndex) return variant;

      if (mediaItem.kind === 'upload') {
        return {
          ...variant,
          image: mediaItem.file,
          mediaPreviewUrl: mediaItem.previewUrl,
        };
      }

      return {
        ...variant,
        image: null,
        image_url: mediaItem.url,
        mediaPreviewUrl: mediaItem.previewUrl,
      };
    }));

    setErrors((prev) => ({ ...prev, submit: null }));
  };

  const handleVariantMediaSelect = (index, mediaItemId) => {
    if (!mediaItemId) {
      handleVariantChange(index, 'image', null);
      handleVariantChange(index, 'image_url', '');
      handleVariantChange(index, 'mediaPreviewUrl', null);
      return;
    }

    const selectedMediaItem = mediaItems.find((item) => item.id === mediaItemId);
    if (selectedMediaItem) {
      assignMediaToVariant(index, selectedMediaItem);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Variant Handlers
  const addVariant = () => {
    setVariants([...variants, { sku: '', name: '', color: '', price: '', discount_price: '', stock_quantity: 0, image: null }]);
  };

  const removeVariant = (index) => {
    const newVariants = [...variants];
    newVariants.splice(index, 1);
    setVariants(newVariants);
  };

  const handleVariantChange = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  // Image Handlers
  const handleImageChange = (e) => {
    if (e.target.files) {
      const newImages = Array.from(e.target.files);
      const invalidFile = newImages.find((file) => validateImageFile(file));

      if (invalidFile) {
        setErrors((prev) => ({ ...prev, submit: validateImageFile(invalidFile) }));
        return;
      }

      setImages(prev => [...prev, ...newImages.map((file, index) => createUploadMediaItem(file, index))]);
      setErrors((prev) => ({ ...prev, submit: null }));
    }
  };

  const removeImage = (index) => {
    setImages(prev => {
      const target = prev[index];
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
    if (primaryImageIndex === index) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > index) {
      setPrimaryImageIndex(prev => prev - 1);
    }
  };

  const removeMediaItem = (mediaItem, visibleIndex) => {
    if (mediaItem.kind === 'existing') {
      if (mediaItem.imageId) {
        setDeletedImageIds((prev) => [...new Set([...prev, mediaItem.imageId])]);
      }
    } else {
      removeImage(visibleIndex - visibleExistingMediaItems.length);
    }

    setPrimaryImageIndex((current) => (current === visibleIndex ? 0 : current > visibleIndex ? current - 1 : current));
  };

  const clearAllMedia = () => {
    setDeletedImageIds(existingMediaItems.map((item) => item.imageId).filter(Boolean));
    images.forEach((image) => {
      if (image.previewUrl) {
        URL.revokeObjectURL(image.previewUrl);
      }
    });
    setImages([]);
    setPrimaryImageIndex(0);
    setErrors((prev) => ({ ...prev, submit: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.sku.trim()) newErrors.sku = 'SKU is required';
    if (!formData.price) newErrors.price = 'Price is required';
    if (!formData.categories || formData.categories.length === 0) newErrors.categories = 'At least one category is required';

    // Variant validation
    variants.forEach((variant, index) => {
      if (!variant.sku) newErrors[`variant_${index}_sku`] = 'Required';
      if (!variant.price) newErrors[`variant_${index}_price`] = 'Required';
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'categories') {
          formData.categories.forEach((catId, index) => {
            data.append(`categories[${index}]`, catId);
          });
        } else if (key === 'min_stock_level') {
          // Ensure min_stock_level is sent as an integer
          const val = parseInt(formData[key], 10);
          data.append(key, isNaN(val) ? 0 : val);
        } else if (formData[key] !== null && formData[key] !== undefined) {
          data.append(key, formData[key]);
        }
      });

      // Append Images
      images.forEach((image) => {
        if (isFileObject(image.file)) {
          data.append('images[]', image.file);
        }
      });

      deletedImageIds.forEach((imageId, index) => {
        data.append(`deleted_image_ids[${index}]`, imageId);
      });

      // Append Variants
      variants.forEach((variant, index) => {
        if (variant.id) {
          data.append(`variants[${index}][id]`, variant.id);
        }
        data.append(`variants[${index}][sku]`, variant.sku);
        data.append(`variants[${index}][name]`, variant.name);
        data.append(`variants[${index}][color]`, variant.color);
        data.append(`variants[${index}][price]`, variant.price);
        if (variant.discount_price) data.append(`variants[${index}][discount_price]`, variant.discount_price);
        data.append(`variants[${index}][stock_quantity]`, variant.stock_quantity);
        if (variant.image_url && !isFileObject(variant.image)) {
          data.append(`variants[${index}][image_url]`, variant.image_url);
        }
        if (isFileObject(variant.image)) {
          data.append(`variants[${index}][image]`, variant.image);
        }
      });

      // Add initial stock warehouse if provided
      if (!isEditMode && initialStockWarehouse) {
        data.append('initial_stock_warehouse_id', initialStockWarehouse);
      }

      if (isEditMode) {
        data.append('_method', 'PUT');
        await dispatch(updateProduct({ id, data })).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Product updated successfully'
        }));
      } else {
        await dispatch(createProduct(data)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Product created successfully'
        }));
      }
      navigate('/products');
    } catch (error) {
      console.error('Failed to save product:', error);
      setErrors({ submit: error.message || 'Failed to save product' });
      dispatch(showNotification({
        type: 'error',
        message: error.message || 'Failed to save product'
      }));
    }
  };


  return (
    <div className="mx-auto max-w-6xl pb-20">
      {/* Header */}
      <div className="relative mb-8 overflow-hidden rounded-[32px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(191,219,254,0.9),_transparent_30%),linear-gradient(135deg,#ffffff_0%,#f8fbff_48%,#eef6ff_100%)] px-6 py-7 shadow-[0_24px_80px_-42px_rgba(15,23,42,0.35)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-10 top-0 h-36 w-36 rounded-full bg-cyan-200/50 blur-3xl" />
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-200/45 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-blue-200/40 blur-2xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start">
          <button
            onClick={() => navigate('/products')}
            className="mr-4 rounded-2xl border border-white/80 bg-white/80 p-3 text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-sky-700/70">
              {isEditMode ? 'Product Studio' : 'New Inventory Item'}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {isEditMode ? 'Edit Product' : 'Create New Product'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Fill in the details to {isEditMode ? 'update the' : 'add a new'} product.
            </p>
          </div>
        </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[360px]">
            <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Categories</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{formData.categories.length}</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Variants</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{variants.length}</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Media</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{mediaItems.length}</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">Stock</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{totalVariantStock}</p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {errors.submit && (
          <div className="flex items-center rounded-2xl border border-red-200 bg-red-50/90 px-4 py-4 text-red-700 shadow-sm">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errors.submit}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Basic Info & Pricing */}
          <div className="lg:col-span-2 space-y-6">

            {/* General Info Card */}
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.28)] backdrop-blur-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <CubeIcon className="h-5 w-5 mr-2 text-indigo-500" />
                General Information
              </h3>

              <InputGroup
                label="Product Name "
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Wireless Headphones"
                error={errors.name}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MultiSelectGroup
                  label="Categories"
                  id="categories"
                  value={formData.categories}
                  onChange={(newValues) => setFormData(prev => ({ ...prev, categories: newValues }))}
                  options={categories}
                  error={errors.categories}
                  placeholder="Select Categories"
                />

                <SelectGroup
                  label="Product Type"
                  id="type"
                  value={formData.type}
                  onChange={handleChange}
                  options={[
                    { id: 'solid', name: 'Solid' },
                    { id: 'liquid', name: 'Liquid' }
                  ]}
                  placeholder="Select Type"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectGroup
                  label="Supplier"
                  id="supplier_id"
                  value={formData.supplier_id}
                  onChange={handleChange}
                  options={suppliers || []}
                  placeholder="Select Supplier"
                />

                <InputGroup
                  label="SKU "
                  id="sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="e.g. WH-001"
                  error={errors.sku}
                />
              </div>

              <TextAreaGroup
                label="Description"
                id="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Detailed product description..."
              />
            </div>

            {/* Pricing & Stock Card */}
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.28)] backdrop-blur-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2 text-green-500" />
                Pricing & Inventory
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputGroup
                  label="Base Price "
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  error={errors.price}
                />
                <InputGroup
                  label="Discount Price"
                  id="discount_price"
                  name="discount_price"
                  type="number"
                  value={formData.discount_price}
                  onChange={handleChange}
                  placeholder="0.00"
                />
                <InputGroup
                  label="Cost Price"
                  id="cost_price"
                  name="cost_price"
                  type="number"
                  value={formData.cost_price}
                  onChange={handleChange}
                  placeholder="0.00"
                />
                <InputGroup
                  label="Min Stock Level"
                  id="min_stock_level"
                  name="min_stock_level"
                  type="number"
                  value={formData.min_stock_level}
                  onChange={handleChange}
                  placeholder="10"
                />
              </div>
            </div>
            {/* Variants Card */}
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.28)] backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <SwatchIcon className="h-5 w-5 mr-2 text-purple-500" />
                  Variants {variants.length > 0 && <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">{variants.length}</span>}
                </h3>
                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex items-center rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                >
                  <PlusIcon className="h-4 w-4 mr-1.5" /> Add Variant
                </button>
              </div>

              {!isEditMode && isAuthorizedToAdjust && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-3">📦 Initial Stock Setup</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SelectGroup
                      label="Warehouse"
                      id="initial_stock_warehouse"
                      value={initialStockWarehouse}
                      onChange={(e) => setInitialStockWarehouse(e.target.value)}
                      options={warehouses}
                      placeholder="Select warehouse for initial stock"
                      required
                    />
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Note</label>
                      <p className="text-sm text-gray-600 pt-2">Enter the initial stock quantity for each variant below. These will be created in the selected warehouse.</p>
                    </div>
                  </div>
                </div>
              )}

              {variants.length === 0 ? (
                <div className="text-center py-12 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border-2 border-dashed border-indigo-200">
                  <SwatchIcon className="mx-auto h-12 w-12 text-indigo-300 mb-3" />
                  <p className="text-sm font-medium text-gray-700 mb-3">No variants added yet.</p>
                  <button type="button" onClick={addVariant} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                    + Add your first variant
                  </button>
                </div>
              ) : (
                <div className={`space-y-4 max-h-[34rem] overflow-y-auto scrollbar-hide ${variants.length > 5 ? 'pr-2' : ''}`}>
                  {variants.map((variant, index) => (
                    <div key={index} className="group relative rounded-[24px] border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8fbff_55%,#f6f3ff_100%)] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_18px_40px_-32px_rgba(79,70,229,0.55)]">
                      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove Variant"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Variant {index + 1}</p>
                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {variant.name || variant.color || variant.sku || 'Configure this option'}
                          </p>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                          {parseInt(variant.stock_quantity, 10) || 0} in stock
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Name</label>
                          <input
                            type="text"
                            value={variant.name ?? ''}
                            onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm py-2 px-2.5 transition-colors"
                            placeholder="e.g. XL"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Color</label>
                          <input
                            type="text"
                            value={variant.color ?? ''}
                            onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm py-2 px-2.5 transition-colors"
                            placeholder="e.g. Red"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">SKU</label>
                          <input
                            type="text"
                            value={variant.sku ?? ''}
                            onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                            className={`block w-full rounded-md border shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm py-2 px-2.5 transition-colors ${errors[`variant_${index}_sku`] ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
                            placeholder="SKU"
                          />
                          {errors[`variant_${index}_sku`] && <p className="text-xs text-red-500 mt-0.5">Required</p>}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Price</label>
                          <input
                            type="number"
                            step="0.01"
                            value={variant.price ?? ''}
                            onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm py-2 px-2.5 transition-colors"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Discount</label>
                          <input
                            type="number"
                            step="0.01"
                            value={variant.discount_price ?? ''}
                            onChange={(e) => handleVariantChange(index, 'discount_price', e.target.value)}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm py-2 px-2.5 transition-colors"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-green-700 uppercase mb-1.5 bg-green-50 px-2 py-1 rounded-md inline-block">📦 Stock</label>
                          <input
                            type="number"
                            value={variant.stock_quantity ?? 0}
                            onChange={(e) => handleVariantChange(index, 'stock_quantity', e.target.value)}
                            className="block w-full rounded-md border-2 border-green-300 shadow-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm py-2 px-2.5 transition-colors bg-green-50 font-semibold text-green-700"
                            placeholder="0"
                          />
                        </div>
                        <div className="sm:col-span-2 md:col-span-4">
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Image</label>
                          <div className="overflow-hidden max-w-full rounded-[20px] border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8fbff_100%)] shadow-sm">
                            <div className="flex items-center gap-4 border-b border-slate-200/80 px-4 py-3">
                              {variant.mediaPreviewUrl || variant.image_url ? (
                                <img
                                  src={variant.mediaPreviewUrl || variant.image_url}
                                  alt={variant.name || variant.sku || `Variant ${index + 1}`}
                                  className="h-18 w-14 rounded-2xl object-cover ring-1 ring-slate-200"
                                />
                              ) : (
                                <div className="flex h-12 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 ring-1 ring-slate-200">
                                  <PhotoIcon className="h-5 w-5" />
                                </div>
                              )}
                              <div className="min-w-full flex-1">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-400">
                                  Variant media
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                  {variant.mediaPreviewUrl || variant.image_url ? 'Image selected' : 'No image selected'}
                                </p>
                                <p className="mt-1 text-xs leading-4 text-slate-500">
                                  Choose from gallery or upload a dedicated image.
                                </p>
                              </div>
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                variant.mediaPreviewUrl || variant.image_url
                                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                  : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200'
                              }`}>
                                {variant.mediaPreviewUrl || variant.image_url ? 'Ready' : 'Empty'}
                              </span>
                            </div>
                            <div className="space-y-2.5 px-3 py-3">
                              {mediaItems.length > 0 && (
                                <select
                                  value=""
                                  onChange={(e) => {
                                    handleVariantMediaSelect(index, e.target.value);
                                    e.target.value = '';
                                  }}
                                  className="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                  <option value="">Choose from Media</option>
                                  {mediaItems.map((item, mediaIndex) => (
                                    <option key={item.id} value={item.id}>
                                      {item.isPrimary ? 'Main' : `Media ${mediaIndex + 1}`} - {item.label}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <div className="flex flex-wrap gap-2 pt-1">
                                {variant.mediaPreviewUrl && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleVariantChange(index, 'image', null);
                                      handleVariantChange(index, 'image_url', '');
                                      handleVariantChange(index, 'mediaPreviewUrl', null);
                                    }}
                                    className="inline-flex items-center rounded-xl bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-600 hover:bg-red-100 transition-colors"
                                  >
                                    Clear image
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {variants.length > 2 && (
                <div className="mt-6 rounded-[24px] border border-indigo-200 bg-indigo-50/80 p-5">
                  <p className="text-sm font-medium text-indigo-900 mb-3">📊 Total Stock Summary</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-indigo-700 uppercase mb-2">Total Stock Across All Variants</label>
                      <div className="text-3xl font-bold text-indigo-600">
                        {variants.reduce((acc, v) => acc + (parseInt(v.stock_quantity) || 0), 0)} units
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-indigo-700 uppercase mb-2">Variant Breakdown</label>
                      <div className="space-y-1 text-sm">
                        {variants.map((v, idx) => (
                          <div key={idx} className="flex justify-between text-indigo-600">
                            <span>{v.name || v.color || `Variant ${idx + 1}`}</span>
                            <span className="font-semibold">{parseInt(v.stock_quantity) || 0} units</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Media & Actions */}
          <div className="space-y-6">
            {/* Media Card */}
            <div className="rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.28)] backdrop-blur-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <PhotoIcon className="h-5 w-5 mr-2 text-blue-500" />
                Media
              </h3>

              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Gallery Controls</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {mediaItems.length > 0 ? `${mediaItems.length} image${mediaItems.length !== 1 ? 's' : ''} in media` : 'No images in media yet'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearAllMedia}
                  disabled={mediaItems.length === 0}
                  className="inline-flex items-center rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear All
                </button>
              </div>

              <div className="relative overflow-hidden rounded-[24px] border-2 border-dashed border-slate-300 bg-[linear-gradient(135deg,#ffffff_0%,#f8fbff_100%)] p-6 text-center transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer">
                <input
                  type="file"
                  multiple
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept={IMAGE_ACCEPT_ATTR}
                />
                <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600 font-medium">Click to upload images</p>
                <p className="text-xs text-gray-500">SVG, PNG, JPG, GIF or WEBP up to 2MB</p>
              </div>

              {mediaItems.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {mediaItems.map((img, idx) => (
                    <div
                      key={img.id}
                      className={`relative group rounded-2xl border p-1 shadow-sm ${primaryImageIndex === idx ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-gray-200 bg-white'}`}
                    >
                      <div className="aspect-w-16 aspect-h-9 h-24 bg-gray-100 rounded overflow-hidden">
                        <img src={img.previewUrl} alt={img.label || 'preview'} className="h-full w-full object-cover" />
                      </div>

                      {img.kind === 'upload' && (
                        <div className="absolute top-1 right-1 flex space-x-1">
                          <button
                            type="button"
                            onClick={() => removeMediaItem(img, idx)}
                            className="bg-white/90 rounded-full p-1 shadow-sm text-gray-500 hover:text-red-500 transition-colors"
                          >
                            <TrashIcon className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      {img.kind === 'existing' && (
                        <div className="absolute top-1 right-1 flex space-x-1">
                          <button
                            type="button"
                            onClick={() => removeMediaItem(img, idx)}
                            className="bg-white/90 rounded-full p-1 shadow-sm text-gray-500 hover:text-red-500 transition-colors"
                            title="Delete saved image"
                          >
                            <TrashIcon className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      <div className="absolute bottom-1 right-1">
                        <button
                          type="button"
                          onClick={() => setPrimaryImageIndex(idx)}
                          className={`p-1.5 rounded-full shadow-sm transition-colors ${primaryImageIndex === idx ? 'bg-indigo-600 text-white' : 'bg-white/90 text-gray-400 hover:text-indigo-600'}`}
                          title={primaryImageIndex === idx ? "Main Image" : "Set as Main Image"}
                        >
                          <StarIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {primaryImageIndex === idx && (
                        <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded shadow-sm font-medium">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions Card */}
            <div className="sticky top-24 rounded-[28px] border border-white/70 bg-white/95 p-6 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.32)] backdrop-blur-sm">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Publish</h3>
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  {isEditMode ? 'Update this product to save changes.' : 'Ready to add this product to your inventory?'}
                </p>
                <div className="flex flex-col gap-3">
                  <button
                    type="submit"
                    className="w-full rounded-2xl border border-transparent bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    {isEditMode ? 'Update Product' : 'Create Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/products')}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
