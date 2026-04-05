import React from 'react';
import PropTypes from 'prop-types';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const StockMovementDetailModal = ({ isOpen, onClose, movement }) => {
  if (!isOpen || !movement) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 modal-backdrop transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom modal-panel text-left overflow-hidden transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900" id="modal-title">
                Stock Movement Details
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Date</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {format(new Date(movement.created_at), 'MMMM d, yyyy HH:mm:ss')}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Type</label>
                  <span className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${movement.type === 'in' ? 'bg-green-100 text-green-800' : 
                      movement.type === 'out' ? 'bg-red-100 text-red-800' : 
                      'bg-blue-100 text-blue-800'}`}>
                    {movement.type.toUpperCase()}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Product</label>
                <p className="mt-1 text-sm text-gray-900 font-semibold">{movement.product?.name || 'N/A'}</p>
                {movement.product?.sku && (
                  <p className="text-xs text-gray-400">SKU: {movement.product.sku}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Warehouse</label>
                <p className="mt-1 text-sm text-gray-900">{movement.warehouse?.name || 'N/A'}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Quantity</label>
                <p className={`mt-1 text-lg font-bold ${movement.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">Reason</label>
                <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                  &ldquo;{movement.reason || 'No reason provided'}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-500">Performed By</label>
                <div className="mt-2 flex items-center">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                    {movement.user?.name?.charAt(0) || 'S'}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{movement.user?.name || 'System'}</p>
                    <p className="text-xs text-gray-500">{movement.user?.email || ''}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onClose}
                className="w-full btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

StockMovementDetailModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  movement: PropTypes.object
};

export default StockMovementDetailModal;
