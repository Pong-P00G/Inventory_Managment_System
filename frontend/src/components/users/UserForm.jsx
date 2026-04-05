import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createUser, updateUser, fetchUserById, clearCurrentUser } from '../../store/slices/userSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { EyeIcon, EyeSlashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const UserForm = ({ initialData, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentUser, loading } = useSelector((state) => state.users);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isEditMode, setIsEditMode] = useState(!!initialData);

  // Determine if running in standalone mode (not in a modal)
  const isStandalone = !onClose;

  useEffect(() => {
    if (initialData) {
      // Modal mode with data
      setIsEditMode(true);
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        password: '',
        role: initialData.role || 'user',
      });
    } else if (id && isStandalone) {
      // Standalone Edit Mode
      setIsEditMode(true);
      dispatch(fetchUserById(id));
    } else {
      // Create Mode
      setIsEditMode(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'user',
      });
      if (isStandalone) {
        dispatch(clearCurrentUser());
      }
    }
  }, [initialData, id, isStandalone, dispatch]);

  // Handle data from fetchUserById
  useEffect(() => {
    if (isStandalone && id && currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        password: '',
        role: currentUser.role || 'user',
      });
    }
  }, [currentUser, isStandalone, id]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate('/users');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    // Password is required only for new users
    if (!isEditMode && !formData.password) newErrors.password = 'Password is required';
    if (formData.password && formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const payload = { ...formData };
      if (isEditMode && !payload.password) {
        delete payload.password; // Don't send empty password on update
      }

      if (isEditMode) {
        const userId = initialData?.id || id;
        await dispatch(updateUser({ id: userId, data: payload })).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'User updated successfully'
        }));
      } else {
        await dispatch(createUser(payload)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'User created successfully'
        }));
      }
      handleClose();
    } catch (error) {
      console.error('Failed to save user:', error);
      setErrors({ submit: typeof error === 'string' ? error : 'Failed to save user.' });
      dispatch(showNotification({
        type: 'error',
        message: typeof error === 'string' ? error : 'Failed to save user'
      }));
    }
  };

  if (loading && isStandalone && isEditMode && !currentUser) {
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
            {isEditMode ? 'Edit User' : 'Create User'}
          </h1>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm border border-red-200">
            {errors.submit}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`input-field ${errors.name ? 'border-red-500' : ''}`}
            placeholder="John Doe"
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`input-field ${errors.email ? 'border-red-500' : ''}`}
            placeholder="john@example.com"
          />
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {isEditMode ? 'Password (leave blank to keep current)' : 'Password'}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`input-field pr-10 ${errors.password ? 'border-red-500' : ''}`}
              placeholder="••••••"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="input-field"
          >
            <option value="user">User</option>
            <option value="stocker">Stocker</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
          >
            {isEditMode ? 'Update User' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;