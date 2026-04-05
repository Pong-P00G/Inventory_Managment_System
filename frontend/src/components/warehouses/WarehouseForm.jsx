import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addWarehouse, updateWarehouse } from '../../store/slices/warehouseSlice';
import { showNotification } from '../../store/slices/uiSlice';
import InputGroup from '../common/InputGroup';

const WarehouseForm = ({ warehouse, onClose }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (warehouse) {
      setFormData({
        name: warehouse.name || '',
        location: warehouse.location || '',
      });
    }
  }, [warehouse]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Warehouse name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (warehouse) {
        await dispatch(updateWarehouse({ id: warehouse.id, ...formData })).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Warehouse updated successfully'
        }));
      } else {
        await dispatch(addWarehouse(formData)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Warehouse created successfully'
        }));
      }
      onClose();
    } catch (error) {
      console.error('Failed to save warehouse:', error);
      setErrors({ submit: error.message || 'Failed to save warehouse' });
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
        label="Warehouse Name"
        id="name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        required
        placeholder="e.g. Main Distribution Center"
      />

      <InputGroup
        label="Location"
        id="location"
        name="location"
        value={formData.location}
        onChange={handleChange}
        error={errors.location}
        required
        placeholder="e.g. New York, NY"
      />

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : warehouse ? 'Update Warehouse' : 'Create Warehouse'}
        </button>
      </div>
    </form>
  );
};

export default WarehouseForm;
