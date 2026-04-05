import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCustomers, deleteCustomer } from '../../store/slices/customerSlice';
import Modal from '../common/Modal';
import CustomerForm from './CustomerForm';
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  PhoneIcon,
  EnvelopeIcon,
  SparklesIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { showNotification } from '../../store/slices/uiSlice';
import { usePermission } from '../../hooks/usePermission';

const CustomerList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.customers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const canCreate = usePermission('customers', 'create');
  const canUpdate = usePermission('customers', 'update');
  const canDelete = usePermission('customers', 'delete');

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  const handleCreate = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await dispatch(deleteCustomer(id)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Customer deleted successfully'
        }));
      } catch (err) {
        dispatch(showNotification({
          type: 'error',
          message: err.message || 'Failed to delete customer'
        }));
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCustomer(null);
  };

  const filteredItems = items.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (customer.phone && customer.phone.toLowerCase().includes(searchTerm.toLowerCase()))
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
            <h3 className="text-sm font-medium text-red-800">Error loading customers</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.45),_transparent_30%),linear-gradient(135deg,#ffffff_0%,#f8fbff_52%,#eef6ff_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-0 h-32 w-32 rounded-full bg-cyan-200/30 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-indigo-200/25 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 shadow-sm">
              <SparklesIcon className="h-3.5 w-3.5" />
              Customer Hub
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Manage customer relationships with a cleaner board</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Keep customer records organized, accessible, and ready for order processing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-[22px] border border-white/70 bg-white/75 px-3 py-2 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Customers</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{items.length}</p>
            </div>
            {canCreate && (
              <button
                type="button"
                onClick={handleCreate}
                className="btn-primary gap-2"
              >
                <PlusIcon className="h-5 w-5" aria-hidden="true" />
                Add Customer
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-[26px] border border-slate-200 bg-white/90 p-5 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.18)]">
        <div className="relative max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            className="block w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-4 text-sm text-slate-700 shadow-inner shadow-slate-100 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            placeholder="Search customers by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </section>

      {/* Grid View */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((customer) => (
          <div key={customer.id} className="group relative overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/95 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-40px_rgba(15,23,42,0.24)]">
            {/* Background Accent */}
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-200 to-indigo-100 opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-2xl"></div>
            <div className="absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-gradient-to-br from-blue-200 to-indigo-100 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl"></div>

            {/* Card Content */}
            <div className="relative p-6 z-10">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 icon-rotate-on-hover">
                    <UserGroupIcon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 truncate max-w-[150px]" title={customer.name}>
                    {customer.name}
                  </h3>
                </div>
              </div>

              {/* Separator */}
              <div className="h-px bg-gradient-to-r from-slate-200 via-indigo-200 to-slate-200 mb-5 opacity-50 group-hover:opacity-100 transition-opacity"></div>

              {/* Contact Information */}
              <div className="space-y-3 mb-6">
                {customer.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <EnvelopeIcon className="flex-shrink-0 h-4 w-4 text-indigo-500" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <PhoneIcon className="flex-shrink-0 h-4 w-4 text-indigo-500" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="text-sm text-gray-600 line-clamp-2 flex gap-2">
                    <span className="flex-shrink-0">📍</span>
                    <span>{customer.address}</span>
                  </div>
                )}
                {!customer.email && !customer.phone && !customer.address && (
                  <div className="text-sm text-gray-400 italic">No contact details available</div>
                )}
              </div>

              {/* Action Buttons */}
              {(canUpdate || canDelete) && (
                <div className="flex gap-3 pt-5 border-t border-slate-200">
                  {canUpdate && (
                    <button
                      onClick={() => handleEdit(customer)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-all duration-200 border border-indigo-200 group/btn hover:shadow-md"
                      title="Edit"
                    >
                      <PencilSquareIcon className="h-4 w-4 group-hover/btn:scale-110 transition-transform" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(customer.id)}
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
              <div className="mx-auto mb-3 h-16 w-16 rounded-full bg-gradient-to-br from-indigo-200 to-cyan-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <UsersIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors duration-200 mb-1">No customers found</h3>
              <p className="text-sm text-gray-500 mb-6">
                Get started by adding a new customer to the system.
              </p>
              {canCreate && (
                <button
                  type="button"
                  onClick={handleCreate}
                  className="btn-primary"
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                  Add Customer
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
      >
        <CustomerForm
          customer={selectedCustomer}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default CustomerList;
