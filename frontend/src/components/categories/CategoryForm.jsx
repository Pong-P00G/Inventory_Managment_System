import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createCategory, updateCategory, fetchCategoryById, clearCurrentCategory } from '../../store/slices/categorySlice';
import { showNotification } from '../../store/slices/uiSlice';
import { PlusIcon, TrashIcon, ExclamationCircleIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const CategoryForm = ({ initialData, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentCategory, loading } = useSelector((state) => state.categories);

  const [rows, setRows] = useState([{ name: '', description: '', discount: '' }]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine if running in standalone mode (not in a modal)
  const isStandalone = !onClose;

  useEffect(() => {
    if (initialData) {
      // Modal mode with data
      setIsEditMode(true);
      setRows([{
        name: initialData.name || '',
        description: initialData.description || '',
        discount: initialData.discount || '',
      }]);
    } else if (id && isStandalone) {
      // Standalone Edit Mode
      setIsEditMode(true);
      dispatch(fetchCategoryById(id));
    } else {
      // Create Mode
      setIsEditMode(false);
      setRows([{ name: '', description: '', discount: '' }]);
      if (isStandalone) {
        dispatch(clearCurrentCategory());
      }
    }
  }, [initialData, id, isStandalone, dispatch]);

  // Handle data from fetchCategoryById
  useEffect(() => {
    if (isStandalone && id && currentCategory) {
      setRows([{
        name: currentCategory.name || '',
        description: currentCategory.description || '',
        discount: currentCategory.discount || '',
      }]);
    }
  }, [currentCategory, isStandalone, id]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/categories');
    }
  };

  const handleChange = (index, field, value) => {
    const newRows = [...rows];
    newRows[index][field] = value;
    setRows(newRows);

    if (errors[`${index}.${field}`]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[`${index}.${field}`];
        return newErrs;
      });
    }
  };

  const handleAddRow = () => {
    setRows([...rows, { name: '', description: '', discount: '' }]);
  };

  const handleRemoveRow = (index) => {
    if (rows.length > 1) {
      const newRows = rows.filter((_, i) => i !== index);
      setRows(newRows);

      // Clear errors for removed row and re-index others (simplified: just clear all for now or leave as is)
      setErrors({});
    }
  };

  const validate = () => {
    const newErrors = {};
    let isValid = true;

    rows.forEach((row, index) => {
      if (!row.name.trim()) {
        newErrors[`${index}.name`] = 'Name is required';
        isValid = false;
      }
      if (row.discount && (isNaN(row.discount) || Number(row.discount) < 0 || Number(row.discount) > 100)) {
        newErrors[`${index}.discount`] = '0-100';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        // Use id from params if initialData is missing (standalone mode)
        const categoryId = initialData?.id || id;
        await dispatch(updateCategory({ id: categoryId, data: rows[0] })).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Category updated successfully'
        }));
      } else {
        const payload = { categories: rows };
        await dispatch(createCategory(payload)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Categories created successfully'
        }));
      }
      handleClose();
    } catch (error) {
      console.error('Failed to save category:', error);
      setErrors({ submit: typeof error === 'string' ? error : 'Failed to save. Check inputs.' });
      dispatch(showNotification({
        type: 'error',
        message: typeof error === 'string' ? error : 'Failed to save category'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && isStandalone && isEditMode && !currentCategory) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className={isStandalone ? "max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-200" : ""}>
      {isStandalone && (
        <div className="mb-6 flex items-center">
          <button
            onClick={handleClose}
            className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-500" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? 'Edit Category' : 'Create Categories'}
          </h1>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        {errors.submit && (
          <div className="rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationCircleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Submission Error</h3>
                <div className="mt-2 text-sm text-red-700">{errors.submit}</div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {rows.map((row, index) => (
            <div key={index} className={`relative grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-12 ${index > 0 ? 'pt-4 border-t border-gray-100' : ''}`}>
              {/* Name Field */}
              <div className="sm:col-span-4">
                <label htmlFor={`name-${index}`} className="block text-sm font-medium leading-6 text-gray-900">
                  Name <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    id={`name-${index}`}
                    value={row.name}
                    onChange={(e) => handleChange(index, 'name', e.target.value)}
                    className={`input-field ${errors[`${index}.name`] ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="e.g. Electronics"
                  />
                  {errors[`${index}.name`] && (
                    <p className="mt-1 text-xs text-red-600">{errors[`${index}.name`]}</p>
                  )}
                </div>
              </div>

              {/* Description Field */}
              <div className="sm:col-span-5">
                <label htmlFor={`description-${index}`} className="block text-sm font-medium leading-6 text-gray-900">
                  Description
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    id={`description-${index}`}
                    value={row.description}
                    onChange={(e) => handleChange(index, 'description', e.target.value)}
                    className="input-field"
                    placeholder="Optional description"
                  />
                </div>
              </div>

              {/* Discount Field */}
              <div className="sm:col-span-2">
                <label htmlFor={`discount-${index}`} className="block text-sm font-medium leading-6 text-gray-900">
                  Discount %
                </label>
                <div className="mt-1">
                  <input
                    type="number"
                    id={`discount-${index}`}
                    value={row.discount}
                    onChange={(e) => handleChange(index, 'discount', e.target.value)}
                    min="0"
                    max="100"
                    className={`input-field ${errors[`${index}.discount`] ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="0"
                  />
                  {errors[`${index}.discount`] && (
                    <p className="mt-1 text-xs text-red-600">{errors[`${index}.discount`]}</p>
                  )}
                </div>
              </div>

              {/* Delete Button (Only if not edit mode and more than 1 row) */}
              {!isEditMode && rows.length > 1 && (
                <div className="sm:col-span-1 flex items-end pb-1.5">
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    className="rounded-md bg-white p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                    title="Remove row"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {!isEditMode && (
          <div className="flex justify-center border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={handleAddRow}
              className="btn-secondary"
            >
              <PlusIcon className="-ml-0.5 h-5 w-5" aria-hidden="true" />
              Add Another Category
            </button>
          </div>
        )}

        <div className="flex justify-end gap-x-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary"
          >
            {isSubmitting ? 'Saving...' : isEditMode ? 'Update Category' : 'Create Categories'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;
