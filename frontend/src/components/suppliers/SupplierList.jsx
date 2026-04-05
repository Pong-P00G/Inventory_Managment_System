import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSuppliers, deleteSupplier } from '../../store/slices/supplierSlice';
import Modal from '../common/Modal';
import SupplierForm from './SupplierForm';
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  TruckIcon,
  PhoneIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';
import { showNotification } from '../../store/slices/uiSlice';
import { usePermission } from '../../hooks/usePermission';

const SupplierList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.suppliers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const canCreate = usePermission('suppliers', 'create');
  const canUpdate = usePermission('suppliers', 'update');
  const canDelete = usePermission('suppliers', 'delete');

  useEffect(() => {
    dispatch(fetchSuppliers());
  }, [dispatch]);

  const handleCreate = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleEdit = (supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        await dispatch(deleteSupplier(id)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Supplier deleted successfully'
        }));
      } catch (err) {
        dispatch(showNotification({
          type: 'error',
          message: err.message || 'Failed to delete supplier'
        }));
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSupplier(null);
  };

  const filteredItems = items.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supplier.contact_person && supplier.contact_person.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (supplier.email && supplier.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
            <h3 className="text-sm font-medium text-red-800">Error loading suppliers</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage your product suppliers and contact information.
          </p>
        </div>
        {canCreate && (
          <div className="mt-4 sm:mt-0">
            <button
              onClick={handleCreate}
              className="btn-primary"
            >
              <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
              Add Supplier
            </button>
          </div>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="relative rounded-md shadow-sm max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            className="block w-full rounded-lg border-gray-300 pl-10 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
            placeholder="Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((supplier) => (
          <div key={supplier.id} className="group relative card overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-1 border-gray-200 bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Background Accent */}
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-100 opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-2xl"></div>
            <div className="absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-gradient-to-br from-blue-200 to-indigo-100 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl"></div>

            {/* Card Content */}
            <div className="relative p-6 z-10">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 icon-rotate-on-hover">
                    <TruckIcon className="h-6 w-6 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-gray-900 truncate">{supplier.name}</h3>
                      {supplier.products_count !== undefined && (
                        <span className="inline-flex items-center rounded-full bg-blue-100 text-blue-700 px-2.5 py-1 text-xs font-semibold ring-1 ring-blue-200">
                          {supplier.products_count}
                        </span>
                      )}
                    </div>
                    {supplier.contact_person && (
                      <p className="text-xs text-gray-500 mt-1">{supplier.contact_person}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Separator */}
              <div className="h-px bg-gradient-to-r from-slate-200 via-indigo-200 to-slate-200 mb-5 opacity-50 group-hover:opacity-100 transition-opacity"></div>

              {/* Contact Information */}
              <div className="space-y-3 mb-6">
                {supplier.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <EnvelopeIcon className="flex-shrink-0 h-4 w-4 text-indigo-500" />
                    <a href={`mailto:${supplier.email}`} className="truncate hover:text-indigo-600 transition-colors">
                      {supplier.email}
                    </a>
                  </div>
                )}
                {supplier.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <PhoneIcon className="flex-shrink-0 h-4 w-4 text-indigo-500" />
                    <a href={`tel:${supplier.phone}`} className="hover:text-indigo-600 transition-colors">
                      {supplier.phone}
                    </a>
                  </div>
                )}
                {supplier.address && (
                  <div className="text-sm text-gray-600 line-clamp-2 flex gap-2">
                    <span className="flex-shrink-0">📍</span>
                    <span>{supplier.address}</span>
                  </div>
                )}
                {!supplier.email && !supplier.phone && !supplier.address && (
                  <div className="text-sm text-gray-400 italic">No contact details available</div>
                )}
              </div>

              {/* Action Buttons */}
              {(canUpdate || canDelete) && (
                <div className="flex gap-3 pt-5 border-t border-slate-200">
                  {canUpdate && (
                    <button
                      onClick={() => handleEdit(supplier)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all duration-200 border border-indigo-200 group/btn hover:shadow-md"
                      title="Edit"
                    >
                      <PencilSquareIcon className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(supplier.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200 border border-red-200 group/btn hover:shadow-md"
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
        {filteredItems.length === 0 && (
          <div className="col-span-full group relative block w-full overflow-hidden rounded-2xl border-2 border-dashed border-indigo-300 p-12 text-center transition-all duration-300 hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 bg-gradient-to-br from-indigo-50 to-blue-50 hover:shadow-lg hover:shadow-indigo-200">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Content */}
            <div className="relative z-10">
              <div className="mx-auto mb-3 h-16 w-16 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <TruckIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors duration-200 mb-1">No suppliers found</h3>
              <p className="text-sm text-gray-500 mb-6">Get started by creating a new supplier.</p>
              {canCreate && (
                <button
                  onClick={handleCreate}
                  className="btn-primary"
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                  Add Supplier
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedSupplier ? 'Edit Supplier' : 'Add New Supplier'}
      >
        <SupplierForm
          supplier={selectedSupplier}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default SupplierList;
