import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { adjustStock, updateStockMovement, fetchStockMovements, fetchStockStats } from '../../store/slices/stockSlice';
import { fetchProducts } from '../../store/slices/productSlice';
import { fetchWarehouses } from '../../store/slices/warehouseSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { XMarkIcon } from '@heroicons/react/24/outline';
import SelectGroup from '../common/SelectGroup';
import InputGroup from '../common/InputGroup';

const StockAdjustmentModal = ({ isOpen, onClose, movement = null }) => {
  const dispatch = useDispatch();
  const { items: products } = useSelector((state) => state.products);
  const { items: warehouses } = useSelector((state) => state.warehouses);
  const { loading } = useSelector((state) => state.stock);

  const [formData, setFormData] = useState({
    product_id: '',
    warehouse_id: '',
    type: 'adjustment',
    quantity: '',
    reason: ''
  });

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchProducts());
      dispatch(fetchWarehouses());

      if (movement) {
        setFormData({
          product_id: movement.product_id,
          warehouse_id: movement.warehouse_id,
          type: movement.type,
          quantity: movement.quantity,
          reason: movement.reason
        });
      } else {
        setFormData({
          product_id: '',
          warehouse_id: '',
          type: 'adjustment',
          quantity: '',
          reason: ''
        });
      }
    }
  }, [isOpen, dispatch, movement]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (movement) {
        await dispatch(updateStockMovement({
          id: movement.id,
          data: {
            ...formData,
            quantity: parseInt(formData.quantity)
          }
        })).unwrap();

        dispatch(showNotification({
          type: 'success',
          message: 'Stock adjustment updated successfully'
        }));
      } else {
        await dispatch(adjustStock({
          ...formData,
          quantity: parseInt(formData.quantity)
        })).unwrap();

        dispatch(showNotification({
          type: 'success',
          message: 'Stock adjusted successfully'
        }));
      }

      // Refresh data
      dispatch(fetchStockMovements());
      dispatch(fetchStockStats());

      onClose();
    } catch (err) {
      dispatch(showNotification({
        type: 'error',
        message: err || 'Failed to process stock adjustment'
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 modal-backdrop transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom modal-panel text-left overflow-hidden transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg leading-6 font-medium" id="modal-title">
                    {movement ? 'Edit Stock Adjustment' : 'Adjust Stock'}
                  </h3>
                  <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <SelectGroup
                    label="Product"
                    id="product_id"
                    name="product_id"
                    value={formData.product_id}
                    onChange={handleChange}
                    options={products}
                    required
                    disabled={!!movement}
                  />

                  <SelectGroup
                    label="Warehouse"
                    id="warehouse_id"
                    name="warehouse_id"
                    value={formData.warehouse_id}
                    onChange={handleChange}
                    options={warehouses}
                    required
                    disabled={!!movement}
                  />

                  <SelectGroup
                    label="Type"
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    options={[
                      { id: 'in', name: 'Stock In' },
                      { id: 'out', name: 'Stock Out' },
                      { id: 'adjustment', name: 'Adjustment' }
                    ]}
                    required
                  />

                  <InputGroup
                    label="Quantity"
                    id="quantity"
                    name="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="Enter quantity (positive or negative)"
                    required
                  />

                  <InputGroup
                    label="Reason"
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Reason for adjustment"
                    required
                  />

                  <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full btn-primary sm:col-start-2 sm:text-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {loading ? 'Processing...' : (movement ? 'Update' : 'Adjust')}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={loading}
                      className="mt-3 w-full btn-secondary sm:mt-0 sm:col-start-1 sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

StockAdjustmentModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  movement: PropTypes.object
};

export default StockAdjustmentModal;
