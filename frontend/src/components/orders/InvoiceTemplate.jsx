import React from 'react';
import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/outline';
import '../../styles/invoice-style.css';
import PropTypes from 'prop-types';

const calculateItemTotal = (item) => {
  const qty = parseFloat(item.quantity) || 0;
  const price = parseFloat(item.unit_price ?? item.price) || 0;
  return qty * price;
};

function InvoiceTemplate({ order, onClose, id = 'invoice-content', className = '' }) {
  const handlePrint = () => window.print();

  const subtotal = (order.items || []).reduce(
    (sum, item) => sum + calculateItemTotal(item),
    0
  );
  const hasAmountFields = order.discount_amount !== undefined || order.tax_amount !== undefined;
  const discountAmount = Number(
    hasAmountFields ? (order.discount_amount ?? 0) : (subtotal * (order.discount || 0)) / 100
  );
  const taxAmount = Number(
    hasAmountFields ? (order.tax_amount ?? 0) : ((subtotal - discountAmount) * (order.tax_rate || 0)) / 100
  );
  const total = Number(order.total_amount ?? (subtotal - discountAmount + taxAmount));

  const invoiceNumber = `INV-${String(order.id).padStart(6, '0')}`;
  const invoiceDate = new Date(order.order_date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className={`invoice-wrapper ${className}`} id={id}>
      {/* No-print header */}
      <div className="no-print mb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Invoice</h2>
        {onClose && (
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700">
            <XMarkIcon className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="invoice-container bg-white p-8 rounded-lg shadow-lg print:shadow-none">
        {/* Company Header */}
        <div className="invoice-header border-b-2 border-indigo-600 pb-6 mb-6">
          <div className="grid grid-cols-3 gap-4 items-start">
            <div>
              <h1 className="text-3xl font-bold text-indigo-600">IMS</h1>
              <p className="text-sm text-gray-600 mt-1">Inventory Management System</p>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-100">INVOICE</h2>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-700">Invoice #: {invoiceNumber}</p>
              <p className="text-sm text-gray-600">Date: {invoiceDate}</p>
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">BILL TO:</h3>
            <div className="text-sm text-gray-700">
              <p className="font-semibold">{order.customer?.name || 'Walk-in Customer'}</p>
              {order.customer?.email && <p className="text-gray-600">{order.customer.email}</p>}
              {order.customer?.phone && <p className="text-gray-600">{order.customer.phone}</p>}
              {order.customer?.address && <p className="text-gray-600">{order.customer.address}</p>}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">SHIP FROM:</h3>
            <div className="text-sm text-gray-700">
              <p className="font-semibold">Inventory Management System</p>
              <p className="text-gray-600">Warehouse</p>
              {order.warehouse && <p className="text-gray-600">{order.warehouse.name}</p>}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-3 px-2 font-semibold text-gray-900">Item</th>
                <th className="text-right py-3 px-2 font-semibold text-gray-900">Qty</th>
                <th className="text-right py-3 px-2 font-semibold text-gray-900">Unit Price</th>
                <th className="text-right py-3 px-2 font-semibold text-gray-900">Amount</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, index) => (
                <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-2">
                    <p className="font-medium text-gray-900">
                      {item.product_name || item.name || item.product?.name || 'Item'}
                    </p>
                    {item.sku && <p className="text-xs text-gray-600">SKU: {item.sku}</p>}
                  </td>
                  <td className="text-right py-3 px-2 text-gray-700">{item.quantity}</td>
                  <td className="text-right py-3 px-2 text-gray-700">
                    ${parseFloat((item.unit_price ?? item.price) || 0).toFixed(2)}
                  </td>
                  <td className="text-right py-3 px-2 font-semibold text-gray-900">
                    ${calculateItemTotal(item).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="col-start-2">
            <div className="bg-gray-50 rounded-lg p-6 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Subtotal:</span>
                <span className="text-gray-900 font-semibold">${subtotal.toFixed(2)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-700">
                    {hasAmountFields ? 'Discount:' : `Discount (${order.discount}%):`}
                  </span>
                  <span className="text-red-600 font-semibold">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              {taxAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-700">
                    {hasAmountFields ? 'Tax:' : `Tax (${order.tax_rate}%):`}
                  </span>
                  <span className="text-gray-900 font-semibold">${taxAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t-2 border-gray-300 pt-3 flex justify-between">
                <span className="text-lg font-bold text-gray-900">Total:</span>
                <span className="text-lg font-bold text-indigo-600">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment / Order Status */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-gray-700">Payment Status:</p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${
                order.payment_status === 'paid'
                  ? 'bg-green-100 text-green-800'
                  : order.payment_status === 'partial'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {order.payment_status
                ? order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)
                : 'Unpaid'}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700">Order Status:</p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${
                order.status === 'completed'
                  ? 'bg-green-100 text-green-800'
                  : order.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {order.status
                ? order.status.charAt(0).toUpperCase() + order.status.slice(1)
                : 'Pending'}
            </span>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="bg-blue-50 rounded-lg p-4 mb-8">
            <p className="text-sm font-semibold text-gray-700 mb-2">Notes:</p>
            <p className="text-sm text-gray-700">{order.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t-2 border-gray-300 pt-6 mt-6 text-center text-xs text-gray-600">
          <p>Thank you for your business!</p>
          <p className="mt-2">This is a system-generated invoice. No signature is required.</p>
        </div>
      </div>

      {/* Print Button */}
      <div className="no-print mt-6 flex gap-2 justify-end">
        <button
          onClick={handlePrint}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PrinterIcon className="h-5 w-5 mr-2" />
          Print Invoice
        </button>
      </div>
    </div>
  );
}

InvoiceTemplate.propTypes = {
  order: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    order_date: PropTypes.string.isRequired,
    items: PropTypes.arrayOf(
      PropTypes.shape({
        product_name: PropTypes.string,
        name: PropTypes.string,
        quantity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        unit_price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        sku: PropTypes.string,
      })
    ).isRequired,
    customer: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string,
      phone: PropTypes.string,
      address: PropTypes.string,
    }),
    discount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tax_rate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    discount_amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    tax_amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    total_amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    payment_status: PropTypes.string,
    warehouse: PropTypes.shape({
      name: PropTypes.string,
    }),
    notes: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func,
  id: PropTypes.string,
  className: PropTypes.string,
};

export default InvoiceTemplate;
