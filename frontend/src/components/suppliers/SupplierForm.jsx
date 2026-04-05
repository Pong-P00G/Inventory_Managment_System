import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { createSupplier, updateSupplier } from '../../store/slices/supplierSlice';
import { showNotification } from '../../store/slices/uiSlice';
import InputGroup from '../common/InputGroup';
import TextAreaGroup from '../common/TextAreaGroup';

const SupplierForm = ({ supplier, onClose }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (supplier) {
      setFormData({
        name: supplier.name || '',
        contact_person: supplier.contact_person || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || ''
      });
    }
  }, [supplier]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Supplier name is required';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (supplier) {
        await dispatch(updateSupplier({ id: supplier.id, data: formData })).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Supplier updated successfully'
        }));
      } else {
        await dispatch(createSupplier(formData)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Supplier created successfully'
        }));
      }
      onClose();
    } catch (error) {
      console.error('Failed to save supplier:', error);
      setErrors({ submit: error.message || 'Failed to save supplier' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
          {errors.submit}
        </div>
      )}

      <InputGroup
        label={<>Supplier Name <span className="text-red-500">*</span></>}
        id="name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        placeholder="e.g. Acme Corp"
        autoFocus
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputGroup
          label="Contact Person"
          id="contact_person"
          name="contact_person"
          value={formData.contact_person}
          onChange={handleChange}
          placeholder="John Doe"
        />

        <InputGroup
          label="Phone Number"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+1 (555) 000-0000"
        />
      </div>

      <InputGroup
        label="Email Address"
        id="email"
        type="email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        placeholder="contact@example.com"
      />

      <TextAreaGroup
        label="Address"
        id="address"
        name="address"
        value={formData.address}
        onChange={handleChange}
        rows={3}
        placeholder="123 Main St, City, Country"
      />

      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : supplier ? 'Update Supplier' : 'Create Supplier'}
        </button>
      </div>
    </form>
  );
};

SupplierForm.propTypes = {
  supplier: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    contact_person: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    address: PropTypes.string
  }),
  onClose: PropTypes.func.isRequired
};

export default SupplierForm;
