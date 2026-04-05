import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeNotification } from '../../store/slices/uiSlice';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon, 
  InformationCircleIcon, 
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const Toast = ({ id, type, message, duration }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeNotification(id));
    }, duration);

    return () => clearTimeout(timer);
  }, [dispatch, id, duration]);

  const icons = {
    success: <CheckCircleIcon className="w-6 h-6 text-green-500" />,
    error: <ExclamationCircleIcon className="w-6 h-6 text-red-500" />,
    info: <InformationCircleIcon className="w-6 h-6 text-blue-500" />,
    warning: <ExclamationTriangleIcon className="w-6 h-6 text-amber-500" />
  };

  const bgColors = {
    success: 'bg-green-50 border-green-100',
    error: 'bg-red-50 border-red-100',
    info: 'bg-blue-50 border-blue-100',
    warning: 'bg-amber-50 border-amber-100'
  };

  return (
    <div className={`flex items-start p-4 mb-3 rounded-lg border shadow-lg transform transition-all duration-300 translate-x-0 opacity-100 w-80 ${bgColors[type] || bgColors.info} animate-slide-in-right`}>
      <div className="flex-shrink-0 mr-3">
        {icons[type] || icons.info}
      </div>
      <div className="flex-1 pt-0.5">
        <p className="text-sm font-medium text-gray-900">{message}</p>
      </div>
      <button 
        onClick={() => dispatch(removeNotification(id))}
        className="ml-4 flex-shrink-0 text-gray-400 hover:text-gray-500 focus:outline-none"
      >
        <XMarkIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

const ToastContainer = () => {
  const notifications = useSelector((state) => state.ui.notifications);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col items-end pointer-events-none">
      <div className="pointer-events-auto">
        {notifications.map((notification) => (
          <Toast key={notification.id} {...notification} />
        ))}
      </div>
    </div>
  );
};

export default ToastContainer;
