import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWarehouses, deleteWarehouse } from '../../store/slices/warehouseSlice';
import { showNotification } from '../../store/slices/uiSlice';
import Modal from '../common/Modal';
import WarehouseForm from './WarehouseForm';
import {
  BuildingOfficeIcon,
  PlusIcon,
  MapPinIcon,
  PencilSquareIcon,
  TrashIcon,
  SparklesIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline';
import { usePermission } from '../../hooks/usePermission';

const WarehouseList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.warehouses);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const canCreate = usePermission('warehouses', 'create');
  const canUpdate = usePermission('warehouses', 'update');
  const canDelete = usePermission('warehouses', 'delete');

  useEffect(() => {
    dispatch(fetchWarehouses());
  }, [dispatch]);

  const handleCreate = () => {
    setSelectedWarehouse(null);
    setIsModalOpen(true);
  };

  const handleEdit = (warehouse) => {
    setSelectedWarehouse(warehouse);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this warehouse?')) {
      try {
        await dispatch(deleteWarehouse(id)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Warehouse deleted successfully'
        }));
      } catch (err) {
        dispatch(showNotification({
          type: 'error',
          message: err.message || 'Failed to delete warehouse'
        }));
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedWarehouse(null);
  };

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-b-2 border-indigo-600 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4 border border-red-200">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading warehouses</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(167,243,208,0.42),_transparent_28%),linear-gradient(135deg,#ffffff_0%,#f8fbff_52%,#ecfdf5_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-0 h-32 w-32 rounded-full bg-emerald-200/35 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-cyan-200/25 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700 shadow-sm">
              <SparklesIcon className="h-3.5 w-3.5" />
              Warehouse Network
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Track storage locations in a dashboard-style board</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Manage the operational footprint of your warehouses and monitor stock spread more clearly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-[22px] border border-white/70 bg-white/75 px-4 py-3 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Locations</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{items.length}</p>
            </div>
            {canCreate && (
              <button
                type="button"
                className="btn-primary gap-2"
                onClick={handleCreate}
              >
                <PlusIcon className="h-5 w-5" aria-hidden="true" />
                Add Warehouse
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Warehouse Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((warehouse) => (
          <div key={warehouse.id} className="group relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/95 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-40px_rgba(15,23,42,0.24)]">
            {/* Background Accent */}
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-100 opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-2xl"></div>
            <div className="absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-gradient-to-br from-blue-200 to-indigo-100 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl"></div>

            {/* Card Content */}
            <div className="relative p-6 z-10">
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-400 p-3 shadow-lg transition-transform duration-300 group-hover:scale-110 icon-rotate-on-hover">
                    <BuildingOfficeIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{warehouse.name}</h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  Active
                </span>
              </div>

              {/* Location */}
              <div className="mb-5 flex items-center gap-2 text-sm text-gray-600">
                <MapPinIcon className="h-4 w-4 text-indigo-500 flex-shrink-0" />
                <span className="font-medium">{warehouse.location}</span>
              </div>

              {/* Separator */}
              <div className="mb-5 h-px bg-gradient-to-r from-slate-200 via-emerald-200 to-slate-200 opacity-50 transition-opacity group-hover:opacity-100"></div>

              {/* Stock Stats */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CircleStackIcon className="h-4 w-4 text-emerald-600" />
                    <span className="text-sm font-medium text-gray-600">Stock Items</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 min-w-[100px] flex-1 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                        style={{ width: `${Math.min((warehouse.stocks?.length || 0) * 5, 100)}%` }}
                      ></div>
                    </div>
                    <span className="min-w-[2rem] text-sm font-bold text-gray-900">{warehouse.stocks?.length || 0}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {(canUpdate || canDelete) && (
                <div className="mt-6 flex gap-3 border-t border-slate-200 pt-5">
                  {canUpdate && (
                    <button
                      onClick={() => handleEdit(warehouse)}
                      className="group/btn flex flex-1 items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-700 transition-all duration-200 hover:bg-indigo-100 hover:shadow-md"
                      title="Edit"
                    >
                      <PencilSquareIcon className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(warehouse.id)}
                      className="group/btn flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 transition-all duration-200 hover:bg-red-100 hover:shadow-md"
                      title="Delete"
                    >
                      <TrashIcon className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Add New Placeholder Card */}
        {canCreate && (
          <button
            onClick={handleCreate}
            className="group relative block w-full overflow-hidden rounded-2xl border-2 border-dashed border-indigo-300 p-8 text-center transition-all duration-300 hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 bg-gradient-to-br from-indigo-50 to-blue-50 hover:shadow-lg hover:shadow-indigo-200"
          >
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Content */}
            <div className="relative z-10">
              <div className="mx-auto mb-3 h-16 w-16 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <PlusIcon className="h-8 w-8 text-indigo-600 group-hover:text-indigo-700" />
              </div>
              <span className="block text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors duration-200 mb-1">
                Add Warehouse
              </span>
              <span className="block text-sm text-gray-500">
                Create a new storage location
              </span>
            </div>
          </button>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}
      >
        <WarehouseForm
          warehouse={selectedWarehouse}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default WarehouseList;
