import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, deleteOrder } from '../../store/slices/orderSlice';
import { PlusIcon, MagnifyingGlassIcon, EyeIcon, TrashIcon, PrinterIcon, ChevronDownIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { showNotification } from '../../store/slices/uiSlice';
import InvoiceTemplate from './InvoiceTemplate';
import invoiceService from '../../services/invoiceService';
import { usePermission } from '../../hooks/usePermission';
import PageSizeSelector from '../common/PageSizeSelector';

export default function OrderList() {
  const dispatch = useDispatch();
  const { orders, loading, pagination } = useSelector((state) => state.orders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [perPage, setPerPage] = useState(10);
  const canCreate = usePermission('orders', 'create');
  const canDelete = usePermission('orders', 'delete');

  const loadOrders = (page = 1) => {
    dispatch(fetchOrders({
      page,
      per_page: perPage,
      search: searchTerm,
      status: statusFilter,
      payment_status: paymentStatusFilter,
      from_date: fromDate,
      to_date: toDate,
      sort_by: sortBy
    }));
  };

  useEffect(() => {
    loadOrders(1);
  }, [dispatch, searchTerm, statusFilter, paymentStatusFilter, fromDate, toDate, sortBy, perPage]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await dispatch(deleteOrder(id)).unwrap();
        dispatch(showNotification({ type: 'success', message: 'Order deleted successfully' }));
      } catch (error) {
        dispatch(showNotification({ type: 'error', message: error || 'Failed to delete order' }));
      }
    }
  };

  const handleViewInvoice = (order) => {
    setSelectedOrder(order);
    setShowInvoice(true);
    setActiveMenu(null);
  };

  const handlePrintOrder = (order) => {
    setSelectedOrder(order);
    invoiceService.printHtml({
      title: invoiceService.generateInvoiceNumber(order.id),
      html: invoiceService.exportAsHTML(order),
      styles: `
        body {
          padding: 20px;
          background: #ffffff;
        }
      `,
    });
    setActiveMenu(null);
  };

  const handleDownloadPdf = async (order) => {
    try {
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-99999px';
      container.style.top = '0';
      container.style.width = '960px';
      container.innerHTML = invoiceService.exportAsHTML(order);

      const invoiceElement = container.querySelector('.invoice-container');

      if (!invoiceElement) {
        throw new Error('Invoice template could not be prepared');
      }

      document.body.appendChild(container);
      await invoiceService.exportElementAsPdf({
        element: invoiceElement,
        filename: `${invoiceService.generateInvoiceNumber(order.id)}.pdf`,
      });
      dispatch(showNotification({ type: 'success', message: 'Invoice PDF downloaded successfully' }));
      document.body.removeChild(container);
    } catch (error) {
      console.error('Error downloading order PDF:', error);
      dispatch(showNotification({ type: 'error', message: 'Failed to download invoice PDF' }));
    } finally {
      const floatingInvoice = document.querySelector('body > div[style*="-99999px"]');
      if (floatingInvoice && floatingInvoice.parentNode) {
        floatingInvoice.parentNode.removeChild(floatingInvoice);
      }
      setActiveMenu(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/50';
      case 'pending': return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/50';
      case 'cancelled': return 'bg-red-50 text-red-700 ring-1 ring-red-200/50';
      default: return 'bg-gray-100 text-gray-800 ring-1 ring-gray-200/50';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/50';
      case 'partial': return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/50';
      case 'unpaid': return 'bg-red-50 text-red-700 ring-1 ring-red-200/50';
      default: return 'bg-gray-100 text-gray-800 ring-1 ring-gray-200/50';
    }
  };

  const sortedOrders = () => {
    const sorted = [...orders];
    switch(sortBy) {
      case 'date-asc':
        return sorted.sort((a, b) => new Date(a.order_date) - new Date(b.order_date));
      case 'date-desc':
        return sorted.sort((a, b) => new Date(b.order_date) - new Date(a.order_date));
      case 'amount-asc':
        return sorted.sort((a, b) => {
          const aTotal = Number(a.total_amount ?? (a.items || []).reduce((sum, item) => {
            const unitPrice = Number(item.unit_price ?? item.price ?? 0);
            return sum + (Number(item.quantity) || 0) * unitPrice;
          }, 0));
          const bTotal = Number(b.total_amount ?? (b.items || []).reduce((sum, item) => {
            const unitPrice = Number(item.unit_price ?? item.price ?? 0);
            return sum + (Number(item.quantity) || 0) * unitPrice;
          }, 0));
          return aTotal - bTotal;
        });
      case 'amount-desc':
        return sorted.sort((a, b) => {
          const aTotal = Number(a.total_amount ?? (a.items || []).reduce((sum, item) => {
            const unitPrice = Number(item.unit_price ?? item.price ?? 0);
            return sum + (Number(item.quantity) || 0) * unitPrice;
          }, 0));
          const bTotal = Number(b.total_amount ?? (b.items || []).reduce((sum, item) => {
            const unitPrice = Number(item.unit_price ?? item.price ?? 0);
            return sum + (Number(item.quantity) || 0) * unitPrice;
          }, 0));
          return bTotal - aTotal;
        });
      case 'status-asc':
        return sorted.sort((a, b) => a.status.localeCompare(b.status));
      case 'status-desc':
        return sorted.sort((a, b) => b.status.localeCompare(a.status));
      default:
        return sorted;
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setPaymentStatusFilter('');
    setFromDate('');
    setToDate('');
    setSortBy('date-desc');
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.last_page) return;
    loadOrders(page);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="mt-2 text-sm text-gray-700">Manage orders, invoices, and payments.</p>
        </div>
        {canCreate && (
          <div className="mt-4 sm:mt-0">
            <Link to="/orders/create" className="btn-primary">
              <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
              Create Order
            </Link>
          </div>
        )}
      </div>

      {/* Search and Filter Section */}
      <div className="card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search orders..."
              className="input-field pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Payment Status Filter */}
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Payment Status</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field"
          >
            <option value="date-desc">Date (Newest)</option>
            <option value="date-asc">Date (Oldest)</option>
            <option value="amount-desc">Amount (Highest)</option>
            <option value="amount-asc">Amount (Lowest)</option>
            <option value="status-asc">Status (A-Z)</option>
            <option value="status-desc">Status (Z-A)</option>
          </select>
        </div>

        {/* Date Range Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="flex items-end">
            <button onClick={resetFilters} className="btn-secondary w-full">
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && selectedOrder && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50 p-4">
          <div className="modal-panel max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <InvoiceTemplate order={selectedOrder} onClose={() => setShowInvoice(false)} />
          </div>
        </div>
      )}

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Invoice</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Items</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="relative">
                        <div className="h-10 w-10 rounded-full border-b-2 border-indigo-600 animate-spin"></div>
                        <div className="absolute top-0 left-0 h-10 w-10 rounded-full border-t-2 border-cyan-500 animate-spin" style={{ animationDirection: 'reverse' }}></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : sortedOrders().length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center mb-3">
                        <EyeIcon className="h-8 w-8 text-indigo-600" />
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-1">No orders found</h3>
                      <p className="text-sm text-gray-500">Try adjusting your filters or create a new order.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedOrders().map((order) => {
                  const total = Number(order.total_amount ?? (order.items || []).reduce((sum, item) => {
                    const unitPrice = Number(item.unit_price ?? item.price ?? 0);
                    return sum + (Number(item.quantity) || 0) * unitPrice;
                  }, 0));
                  const invoiceNumber = `INV-${String(order.id).padStart(6, '0')}`;
                  const orderDate = new Date(order.order_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });

                  return (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-indigo-600">{invoiceNumber}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.customer ? order.customer.name : 'Walk-in Customer'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {(() => {
                          const itemNames = (order.items || []).map(
                            (item) => item.product_name || item.name || item.product?.name || 'Item'
                          );
                          if (itemNames.length === 0) return '—';
                          if (itemNames.length === 1) return itemNames[0];
                          const [first, ...rest] = itemNames;
                          return (
                            <span title={itemNames.join(', ')}>
                              {first} <span className="text-xs text-indigo-500 font-medium">+{rest.length} more</span>
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{orderDate}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 ring-1 ring-green-200/50 shadow-sm">
                          ${total.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(order.status)}`}>
                          {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${getPaymentStatusColor(order.payment_status)}`}>
                          {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1) || 'Unpaid'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenu(activeMenu === order.id ? null : order.id)}
                            className="btn-secondary px-3 py-1.5 text-xs"
                          >
                            Actions
                            <ChevronDownIcon className="h-4 w-4 ml-1" />
                          </button>

                          {activeMenu === order.id && (
                            <div className="absolute right-0 mt-2 w-48 modal-panel rounded-xl overflow-hidden z-10 animate-fade-scale">
                              <button
                                onClick={() => handleViewInvoice(order)}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                              >
                                <EyeIcon className="h-4 w-4 mr-2 text-gray-400" />
                                View as Invoice
                              </button>
                              <button
                                onClick={() => handlePrintOrder(order)}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                              >
                                <PrinterIcon className="h-4 w-4 mr-2 text-gray-400" />
                                Print
                              </button>
                              <button
                                onClick={() => handleDownloadPdf(order)}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                              >
                                <ArrowDownTrayIcon className="h-4 w-4 mr-2 text-gray-400" />
                                Download PDF
                              </button>
                              <Link
                                to={`/orders/${order.id}`}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                              >
                                <EyeIcon className="h-4 w-4 mr-2 text-gray-400" />
                                View Details
                              </Link>
                              {canDelete && (
                                <button
                                  onClick={() => {
                                    handleDelete(order.id);
                                    setActiveMenu(null);
                                  }}
                                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center transition-colors"
                                >
                                  <TrashIcon className="h-4 w-4 mr-2 text-red-400" />
                                  Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-gray-600">
              {pagination.total > 0 ? (
                <>Showing {(pagination.current_page - 1) * perPage + 1}–{Math.min(pagination.current_page * perPage, pagination.total)} of {pagination.total} orders</>
              ) : (
                'No orders'
              )}
            </span>
            <PageSizeSelector value={perPage} onChange={setPerPage} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page <= 1}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(pagination.last_page, 5) }, (_, i) => {
              let page;
              if (pagination.last_page <= 5) {
                page = i + 1;
              } else if (pagination.current_page <= 3) {
                page = i + 1;
              } else if (pagination.current_page >= pagination.last_page - 2) {
                page = pagination.last_page - 4 + i;
              } else {
                page = pagination.current_page - 2 + i;
              }
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    page === pagination.current_page
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-gray-300 bg-white hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page >= pagination.last_page}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
