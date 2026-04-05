import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStock, fetchStockMovements, fetchStockStats, deleteStockMovement } from '../../store/slices/stockSlice';
import { ClipboardDocumentListIcon, ArrowPathIcon, ExclamationTriangleIcon, CheckCircleIcon, CubeIcon, EyeIcon, PencilSquareIcon, TrashIcon, QueueListIcon, ClockIcon } from '@heroicons/react/24/outline';
import StockAdjustmentModal from './StockAdjustmentModal';
import StockMovementDetailModal from './StockMovementDetailModal';
import { format } from 'date-fns';
import { showNotification } from '../../store/slices/uiSlice';
import { usePermission } from '../../hooks/usePermission';
import PageSizeSelector from '../common/PageSizeSelector';

const StockManagement = () => {
  const dispatch = useDispatch();
  const { items: inventory, movements, stats, loading, pagination } = useSelector((state) => state.stock);
  const canCreate = usePermission('stock', 'create');
  const canUpdate = usePermission('stock', 'update');
  const canDelete = usePermission('stock', 'delete');

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' or 'history'
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all', 'adjustment', 'in', 'out'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [perPage, setPerPage] = useState(20);

  useEffect(() => {
    dispatch(fetchStockStats());
    dispatch(fetchStock({ page: 1, perPage }));
    dispatch(fetchStockMovements({ page: 1, perPage }));
  }, [dispatch, perPage]);

  const handlePageChange = (page) => {
    if (activeTab === 'inventory') {
      dispatch(fetchStock({ page, perPage }));
    } else {
      dispatch(fetchStockMovements({ page, perPage }));
    }
  };

  const filteredMovements = movements?.filter(m => {
    if (historyFilter === 'all') return true;
    return m.type === historyFilter;
  });

  const stockStats = [
    { name: 'Total Items', value: stats?.total_items || 0, icon: CubeIcon, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Low Stock', value: stats?.low_stock || 0, icon: ExclamationTriangleIcon, color: 'text-amber-600', bg: 'bg-amber-100' },
    { name: 'Total Quantity', value: stats?.total_quantity || 0, icon: CheckCircleIcon, color: 'text-green-600', bg: 'bg-green-100' },
  ];

  const handleSync = () => {
    dispatch(fetchStockStats());
    dispatch(fetchStock({ page: pagination.current_page || 1, perPage }));
    dispatch(fetchStockMovements({ page: pagination.current_page || 1, perPage }));
  };

  const handleViewDetail = (movement) => {
    setSelectedMovement(movement);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (movement) => {
    setSelectedMovement(movement);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock movement? This will revert the stock change.')) {
      try {
        await dispatch(deleteStockMovement(id)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Stock movement deleted successfully'
        }));
        dispatch(fetchStockStats());
        dispatch(fetchStock({ page: 1, perPage }));
      } catch (err) {
        dispatch(showNotification({
          type: 'error',
          message: err || 'Failed to delete stock movement'
        }));
      }
    }
  };

  const handleOpenAdjustmentModal = () => {
    setSelectedMovement(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.42),_transparent_30%),linear-gradient(135deg,#ffffff_0%,#f8fbff_50%,#eef6ff_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-0 h-32 w-32 rounded-full bg-cyan-200/35 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-indigo-200/30 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">Stock Management</h1>
            <p className="mt-2 text-sm text-slate-600">
            Track inventory levels, adjustments, and transfers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSync}
              className="btn-secondary"
            >
              <ArrowPathIcon className={`-ml-0.5 mr-1.5 h-5 w-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Sync Stock
            </button>
            {canCreate && (
              <button
                type="button"
                onClick={handleOpenAdjustmentModal}
                className="btn-primary"
              >
                <ClipboardDocumentListIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                Stock Adjustment
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stockStats.map((item) => (
          <div key={item.name} className="card p-5 flex items-center border border-slate-100 hover:shadow-md transition-shadow">
            <div className={`flex-shrink-0 rounded-lg p-3 ${item.bg}`}>
              <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                <dd>
                  <div className="text-lg font-bold text-gray-900">{item.value}</div>
                </dd>
              </dl>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs Section */}
      <div className="border-b border-gray-200 bg-white rounded-t-2xl shadow-sm">
        <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`
              flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'inventory'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
            `}
          >
            <QueueListIcon className="mr-2 h-5 w-5" />
            Inventory Levels
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`
              flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
              ${activeTab === 'history'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
            `}
          >
            <ClockIcon className="mr-2 h-5 w-5" />
            Stock History
          </button>
        </nav>
      </div>

      <div className="card overflow-hidden rounded-t-none border border-slate-200/80">
        {activeTab === 'inventory' ? (
          <>
            <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/40 px-6 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Inventory Levels</h3>
                  <p className="mt-1 text-sm text-slate-600">Live stock by product and warehouse</p>
                </div>
                <div className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 shadow-sm">
                  Records: {inventory?.length || 0}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              {inventory && inventory.length > 0 ? (
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50/80">
                    <tr>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Warehouse</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">SKU</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock Status</th>
                      <th scope="col" className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Stock</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {inventory.map((item) => (
                      <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                          {item.product?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {item.warehouse?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                          <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono font-medium">
                            {item.product?.sku || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset
                            ${item.quantity <= (item.product?.min_stock_level || 5)
                              ? 'bg-red-50 text-red-700 ring-red-200'
                              : 'bg-emerald-50 text-emerald-700 ring-emerald-200'}`}>
                            {item.quantity <= (item.product?.min_stock_level || 5) ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-slate-900">
                          <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                            {item.quantity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4 ring-1 ring-slate-200">
                    <CubeIcon className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900">No inventory records found</h3>
                  <p className="mt-1 text-sm text-slate-500">Once you add stock, it will appear here.</p>
                </div>
              )}
            </div>
            {pagination && pagination.last_page >= 1 && (
              <div className="bg-gradient-to-r from-gray-50 to-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium text-gray-600">
                    {pagination.total > 0 ? (
                      <>Showing {(pagination.current_page - 1) * perPage + 1}–{Math.min(pagination.current_page * perPage, pagination.total)} of {pagination.total} records</>
                    ) : (
                      'No records'
                    )}
                  </span>
                  <PageSizeSelector value={perPage} onChange={setPerPage} />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                    disabled={pagination.current_page === 1}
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
                    disabled={pagination.current_page === pagination.last_page}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="overflow-x-auto">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Filter History</h3>
                <div className="flex gap-2">
                  {['all', 'adjustment', 'in', 'out'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setHistoryFilter(type)}
                      className={`px-3 py-1 text-xs font-medium rounded-full transition-all border
                        ${historyFilter === type
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              {filteredMovements && filteredMovements.length > 0 ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Warehouse</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredMovements.map((movement) => (
                      <tr key={movement.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="font-medium text-gray-900">{format(new Date(movement.created_at), 'MMM d, yyyy')}</div>
                          <div className="text-xs text-gray-400">{format(new Date(movement.created_at), 'HH:mm')}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {movement.product?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {movement.warehouse?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${movement.type === 'in' ? 'bg-green-100 text-green-800' :
                              movement.type === 'out' ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'}`}>
                            {movement.type.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                          {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleViewDetail(movement)}
                              className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-1.5 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <EyeIcon className="h-5 w-5" />
                            </button>
                            {canUpdate && (
                              <button
                                onClick={() => handleEdit(movement)}
                                className="text-amber-600 hover:text-amber-900 bg-amber-50 p-1.5 rounded-lg transition-colors"
                                title="Edit Movement"
                              >
                                <PencilSquareIcon className="h-5 w-5" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                onClick={() => handleDelete(movement.id)}
                                className="text-red-600 hover:text-red-900 bg-red-50 p-1.5 rounded-lg transition-colors"
                                title="Delete Movement"
                              >
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <ClockIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-gray-900">No matching history found</h3>
                  <p className="mt-1 text-sm text-gray-500">Try changing your filters or add a new adjustment.</p>
                </div>
              )}
            </div>
            {pagination && pagination.last_page >= 1 && (
              <div className="bg-gradient-to-r from-gray-50 to-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium text-gray-600">
                    {pagination.total > 0 ? (
                      <>Showing {(pagination.current_page - 1) * perPage + 1}–{Math.min(pagination.current_page * perPage, pagination.total)} of {pagination.total} records</>
                    ) : (
                      'No records'
                    )}
                  </span>
                  <PageSizeSelector value={perPage} onChange={setPerPage} />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                    disabled={pagination.current_page === 1}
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
                    disabled={pagination.current_page === pagination.last_page}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium bg-white disabled:opacity-50 hover:bg-gray-50 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <StockAdjustmentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedMovement(null);
        }}
        movement={selectedMovement}
      />

      <StockMovementDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedMovement(null);
        }}
        movement={selectedMovement}
      />
    </div>
  );
};

export default StockManagement;
