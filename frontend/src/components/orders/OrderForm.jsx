import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchProducts } from '../../store/slices/productSlice';
import { createOrder } from '../../store/slices/orderSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { PlusIcon, TrashIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import InputGroup from '../common/InputGroup';
import SelectGroup from '../common/SelectGroup';
import TextAreaGroup from '../common/TextAreaGroup';

export default function OrderForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: customers } = useSelector((state) => state.customers);
  const { items: products } = useSelector((state) => state.products);

  const [formData, setFormData] = useState({
    customer_id: null,
    order_date: new Date().toISOString().split('T')[0],
    status: 'pending',
    items: [],
    tax_amount: 0,
    discount_amount: 0,
    notes: null,
    payment_method: 'cash',
    payment_status: 'paid',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    dispatch(fetchCustomers());
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { product_id: null, quantity: 1, unit_price: 0, subtotal: 0 }
      ]
    });
  };

  const handleRemoveItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value };

    if (field === 'product_id') {
      const product = products.find(p => p.id === parseInt(value));
      if (product) {
        item.unit_price = parseFloat(product.price);
      }
    }

    if (field === 'quantity' || field === 'unit_price') {
      const qty = field === 'quantity' ? parseInt(value) : item.quantity;
      const price = field === 'unit_price' ? parseFloat(value) : item.unit_price;
      item.subtotal = qty * price;
    }

    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value === '' ? null : value
    });
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate customer is selected
    if (!formData.customer_id) {
      newErrors.customer_id = 'Please select a customer';
    }

    // Validate at least one item exists
    if (!formData.items || formData.items.length === 0) {
      newErrors.items = 'Please add at least one order item';
    }

    // Validate each item
    formData.items.forEach((item, idx) => {
      if (!item.product_id) {
        newErrors[`item_${idx}_product`] = 'Please select a product';
      }
      if (!item.quantity || item.quantity <= 0) {
        newErrors[`item_${idx}_quantity`] = 'Quantity must be greater than 0';
      }
    });

    return newErrors;
  };

  const mapBackendErrors = (backendErrors) => {
    if (!backendErrors || typeof backendErrors !== 'object') return {};
    const mapped = {};

    Object.entries(backendErrors).forEach(([key, value]) => {
      const normalizedValue = Array.isArray(value) ? value[0] : value;
      if (key.startsWith('items.')) {
        const match = key.match(/^items\.(\d+)\.(\w+)$/);
        if (match) {
          const [, index, field] = match;
          if (field === 'product_id') {
            mapped[`item_${index}_product`] = normalizedValue;
          } else if (field === 'quantity') {
            mapped[`item_${index}_quantity`] = normalizedValue;
          } else {
            mapped[`item_${index}_${field}`] = normalizedValue;
          }
          return;
        }
      }
      mapped[key] = normalizedValue;
    });

    return mapped;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous messages
    setErrors({});
    setSuccessMessage('');

    // Client-side validation
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      // Prepare data with null values for empty optional fields
      const submitData = {
        customer_id: formData.customer_id || null,
        order_date: formData.order_date,
        status: formData.status,
        items: formData.items.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
          unit_price: parseFloat(item.unit_price),
        })),
        tax_amount: formData.tax_amount || null,
        discount_amount: formData.discount_amount || null,
        notes: formData.notes || null,
        payment_method: formData.payment_method || null,
        payment_status: formData.payment_status,
      };

      await dispatch(createOrder(submitData)).unwrap();

      // Success! Reset form and show message
      setSuccessMessage('Order created successfully!');
      
      // Reset form to initial state
      setFormData({
        customer_id: null,
        order_date: new Date().toISOString().split('T')[0],
        status: 'pending',
        items: [],
        tax_amount: 0,
        discount_amount: 0,
        notes: null,
        payment_method: 'cash',
        payment_status: 'paid',
      });

      // Show notification and redirect
      dispatch(showNotification({
        type: 'success',
        message: 'Order created successfully!'
      }));

      setTimeout(() => {
        navigate('/orders');
      }, 1500);

    } catch (error) {
      console.error('Order creation error:', error);
      if (error?.errors) {
        setErrors(mapBackendErrors(error.errors));
      } else if (error?.message) {
        setErrors({ general: error.message });
      } else {
        setErrors({ 
          general: 'An unexpected error occurred. Please try again.' 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircleIcon className="w-5 h-5 text-green-600" />
          <p className="text-green-700">{successMessage}</p>
        </div>
      )}

      {/* General Error Message */}
      {errors.general && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
          <p className="text-red-700">{errors.general}</p>
        </div>
      )}

      {/* Customer Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Customer <span className="text-red-500">*</span>
        </label>
        <select
          name="customer_id"
          value={formData.customer_id || ''}
          onChange={handleInputChange}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            errors.customer_id ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">Select a customer</option>
          {customers.map(customer => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
        {errors.customer_id && (
          <p className="text-red-500 text-sm mt-1">{errors.customer_id}</p>
        )}
      </div>

      {/* Order Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Order Date <span className="text-red-500">*</span>
        </label>
        <InputGroup
          type="date"
          name="order_date"
          value={formData.order_date}
          onChange={handleInputChange}
        />
      </div>

      {/* Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status <span className="text-red-500">*</span>
        </label>
        <SelectGroup
          name="status"
          value={formData.status}
          onChange={handleInputChange}
          options={[
            { value: 'pending', label: 'Pending' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' }
          ]}
        />
      </div>

      {/* Items Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Order Items <span className="text-red-500">*</span>
        </h3>
        {errors.items && (
          <p className="text-red-500 text-sm mb-3">{errors.items}</p>
        )}
        
        {formData.items.map((item, index) => (
          <div key={index} className="mb-4 p-4 border border-gray-200 rounded-lg">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product <span className="text-red-500">*</span>
                </label>
                <select
                  value={item.product_id || ''}
                  onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors[`item_${index}_product`] ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">-- Select product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
                {errors[`item_${index}_product`] && (
                  <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_product`]}</p>
                )}
                {errors[`item_${index}_stock`] && (
                  <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_stock`]}</p>
                )}
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                    errors[`item_${index}_quantity`] ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors[`item_${index}_quantity`] && (
                  <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_quantity`]}</p>
                )}
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.unit_price}
                  onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtotal
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={item.subtotal}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div className="col-span-2 flex items-end">
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
                >
                  <TrashIcon className="w-4 h-4" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddItem}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          <PlusIcon className="w-4 h-4" />
          Add Item
        </button>
      </div>

      {/* Tax & Discount */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tax Amount
          </label>
          <InputGroup
            type="number"
            step="0.01"
            min="0"
            name="tax_amount"
            value={formData.tax_amount}
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Discount Amount
          </label>
          <InputGroup
            type="number"
            step="0.01"
            min="0"
            name="discount_amount"
            value={formData.discount_amount}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {/* Payment Method & Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <SelectGroup
            name="payment_method"
            value={formData.payment_method}
            onChange={handleInputChange}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'transfer', label: 'Transfer' },
              { value: 'check', label: 'Check' }
            ]}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Status <span className="text-red-500">*</span>
          </label>
          <SelectGroup
            name="payment_status"
            value={formData.payment_status}
            onChange={handleInputChange}
            options={[
              { value: 'paid', label: 'Paid' },
              { value: 'unpaid', label: 'Unpaid' },
              { value: 'partial', label: 'Partial' }
            ]}
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes
        </label>
        <TextAreaGroup
          name="notes"
          value={formData.notes || ''}
          onChange={handleInputChange}
          rows="4"
        />
      </div>

      {/* Submit Button */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className={`flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium ${
            loading 
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-blue-700'
          } transition-colors flex items-center justify-center gap-2`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Creating Order...
            </>
          ) : (
            'Create Order'
          )}
        </button>
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
