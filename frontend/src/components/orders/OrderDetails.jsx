import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrder, updateOrder } from '../../store/slices/orderSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { ArrowLeftIcon, PrinterIcon, EyeIcon, ArrowDownTrayIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import InvoiceTemplate from './InvoiceTemplate';
import invoiceService from '../../services/invoiceService';
import { usePermission } from '../../hooks/usePermission';

export default function OrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentOrder: order, loading, error } = useSelector((state) => state.orders);
  const [showInvoice, setShowInvoice] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const canUpdate = usePermission('orders', 'update');

  useEffect(() => {
    if (id) {
      dispatch(fetchOrder(id));
    }
  }, [id, dispatch]);

  const handleStatusChange = async (newStatus) => {
    try {
      await dispatch(updateOrder({ 
        id: order.id, 
        status: newStatus,
        payment_status: order.payment_status || 'unpaid',
      })).unwrap();
      dispatch(showNotification({ type: 'success', message: 'Order status updated successfully' }));
    } catch (err) {
      dispatch(showNotification({ type: 'error', message: err || 'Failed to update status' }));
    }
  };

  const handlePrintInvoice = () => {
    const element = document.getElementById('invoice-content');
    if (element) {
      invoiceService.printInvoice(element);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      if (!order) return;
      const element = document.getElementById('invoice-content');

      if (!element) {
        throw new Error('Invoice content not found');
      }

      element.classList.add('invoice-pdf');
      await invoiceService.generatePDF(order, element);
      dispatch(showNotification({ type: 'success', message: 'PDF downloaded successfully' }));
    } catch (err) {
      console.error('Error downloading PDF:', err);
      dispatch(showNotification({ 
        type: 'error', 
        message: 'PDF libraries not available. Please try printing instead.' 
      }));
    } finally {
      document.getElementById('invoice-content')?.classList.remove('invoice-pdf');
    }

    setShowDownloadMenu(false);
  };

  const calculateTotals = () => {
    if (!order || !order.items) return { subtotal: 0, discount: 0, tax: 0, total: 0 };
    
    const subtotal = order.items.reduce((sum, item) => {
      const unitPrice = Number(item.unit_price ?? item.price ?? 0);
      return sum + (Number(item.quantity) || 0) * unitPrice;
    }, 0);
    const discountAmount = Number(order.discount_amount ?? 0);
    const taxAmount = Number(order.tax_amount ?? 0);
    const total = Number(order.total_amount ?? (subtotal + taxAmount - discountAmount));

    return { subtotal, discountAmount, taxAmount, total };
  };

  if (loading) return <div className="p-6 text-center">Loading order details...</div>;
  if (error) return <div className="p-6 text-center text-red-600">Error: {error}</div>;
  if (!order) return <div className="p-6 text-center">Order not found</div>;

  const totals = calculateTotals();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header with Back Button and Actions */}
      <div className="flex items-center justify-between">
        <Link to="/orders" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeftIcon className="h-5 w-5 mr-1" />
          Back to Orders
        </Link>
        {canUpdate && (
          <div className="flex space-x-3">
            {order.status !== 'cancelled' && (
              <>
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleStatusChange('completed')}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Mark as Completed
                  </button>
                )}
                <button
                  onClick={() => handleStatusChange('cancelled')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Cancel Order
                </button>
              </>
            )}
            {order.status === 'cancelled' && (
              <button
                onClick={() => handleStatusChange('pending')}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Restore to Pending
              </button>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="bg-white shadow rounded-lg p-6 flex gap-3 flex-wrap">
        <button
          onClick={() => setShowInvoice(!showInvoice)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <EyeIcon className="h-5 w-5 mr-2" />
          {showInvoice ? 'Hide Invoice' : 'View as Invoice'}
        </button>

        <button
          onClick={handlePrintInvoice}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PrinterIcon className="h-5 w-5 mr-2" />
          Print Invoice
        </button>

        <div className="relative">
          <button
            onClick={() => setShowDownloadMenu(!showDownloadMenu)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
            Download
            <ChevronDownIcon className="h-4 w-4 ml-2" />
          </button>

          {showDownloadMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
              <button
                onClick={handleDownloadPDF}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                Download as PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Invoice View Toggle */}
      {showInvoice && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <InvoiceTemplate
            id="invoice-content-preview"
            order={order}
            onClose={() => setShowInvoice(false)}
          />
        </div>
      )}

      {/* Hidden print-only invoice to ensure print always has content */}
      <div className="invoice-print-only">
        <InvoiceTemplate id="invoice-content" order={order} />
      </div>

      {/* Order Details Section */}
      {!showInvoice && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Info Card */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Order #{order.id}
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Placed on {new Date(order.order_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {/* Customer Info */}
              <div className="px-4 py-5 sm:p-6 border-b border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Customer Information</h4>
                {order.customer ? (
                  <div className="space-y-2">
                    <p><span className="font-medium">Name:</span> {order.customer.name}</p>
                    {order.customer.email && <p><span className="font-medium">Email:</span> {order.customer.email}</p>}
                    {order.customer.phone && <p><span className="font-medium">Phone:</span> {order.customer.phone}</p>}
                    {order.customer.address && <p><span className="font-medium">Address:</span> {order.customer.address}</p>}
                  </div>
                ) : (
                  <p className="text-gray-600">Walk-in Customer</p>
                )}
              </div>

              {/* Items Table */}
              <div className="px-4 py-5 sm:p-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Items</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 border border-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Product</th>
                        <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Quantity</th>
                        <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Unit Price</th>
                        <th className="px-4 py-2 text-right text-sm font-semibold text-gray-700">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {(order.items || []).map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.product_name || item.name}</td>
                          <td className="px-4 py-2 text-right text-sm text-gray-600">{item.quantity}</td>
                          <td className="px-4 py-2 text-right text-sm text-gray-600">
                            ${Number(item.unit_price ?? item.price ?? 0).toFixed(2)}
                          </td>
                          <td className="px-4 py-2 text-right text-sm font-semibold text-gray-900">
                            ${(Number(item.quantity) * Number(item.unit_price ?? item.price ?? 0)).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {order.notes && (
                <div className="px-4 py-5 sm:p-6 border-t border-gray-200 bg-blue-50">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Notes</h4>
                  <p className="text-sm text-gray-600">{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Order Summary</h3>
              
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="text-sm font-medium text-gray-700">Subtotal</dt>
                  <dd className="text-sm font-semibold text-gray-900">${totals.subtotal.toFixed(2)}</dd>
                </div>

                {totals.discountAmount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-sm font-medium text-gray-700">Discount</dt>
                    <dd className="text-sm font-semibold text-red-600">-${totals.discountAmount.toFixed(2)}</dd>
                  </div>
                )}

                {totals.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-sm font-medium text-gray-700">Tax</dt>
                    <dd className="text-sm font-semibold text-gray-900">${totals.taxAmount.toFixed(2)}</dd>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-4 flex justify-between">
                  <dt className="text-lg font-bold text-gray-900">Total</dt>
                  <dd className="text-lg font-bold text-indigo-600">${totals.total.toFixed(2)}</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3 border-t border-gray-200 pt-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order Status</p>
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                    order.status === 'completed' ? 'bg-green-100 text-green-800' :
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Unknown'}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                    order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                    order.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1) || 'Unpaid'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
