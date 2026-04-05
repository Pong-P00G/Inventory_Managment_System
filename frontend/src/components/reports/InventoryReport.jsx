import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { fetchDashboardStats } from '../../store/slices/dashboardSlice';
import { fetchStockMovements, fetchStockStats } from '../../store/slices/stockSlice';
import { showNotification } from '../../store/slices/uiSlice';
import invoiceService from '../../services/invoiceService';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const formatCurrency = (value) => currencyFormatter.format(Number(value) || 0);
const formatCompact = (value) => compactNumberFormatter.format(Number(value) || 0);

const downloadBlob = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const InventoryReport = () => {
  const dispatch = useDispatch();
  const reportRef = useRef(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const { stats } = useSelector((state) => state.dashboard);
  const { movements, stats: stockStats, loading } = useSelector((state) => state.stock);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchStockMovements());
    dispatch(fetchStockStats());
  }, [dispatch]);

  const reportStats = [
    {
      name: 'Inventory Value',
      value: formatCurrency(stats?.inventory_value || 0),
      note: 'Calculated from stock quantity x cost price',
      icon: CurrencyDollarIcon,
      accent: 'bg-slate-950',
      tint: 'bg-cyan-200/70',
    },
    {
      name: 'Low Stock Items',
      value: formatCompact(stats?.low_stock || 0),
      note: 'Products below minimum threshold',
      icon: ExclamationTriangleIcon,
      accent: 'bg-amber-500',
      tint: 'bg-amber-200/80',
    },
    {
      name: 'Total Products',
      value: formatCompact(stats?.total_products || 0),
      note: `${stats?.new_products_month || 0} added in the last 30 days`,
      icon: CubeIcon,
      accent: 'bg-blue-600',
      tint: 'bg-blue-200/80',
    },
    {
      name: 'Stock Units',
      value: formatCompact(stockStats?.total_quantity || 0),
      note: `${stockStats?.total_items || 0} inventory records tracked`,
      icon: ChartBarIcon,
      accent: 'bg-emerald-600',
      tint: 'bg-emerald-200/80',
    },
  ];

  const movementInsights = useMemo(() => {
    const summary = {
      inboundQuantity: 0,
      outboundQuantity: 0,
      inboundValue: 0,
      outboundValue: 0,
      byProduct: new Map(),
    };

    (movements || []).forEach((movement) => {
      const quantity = Math.abs(Number(movement.quantity) || 0);
      const unitCost = Number(movement.product?.cost_price || 0);
      const movementValue = quantity * unitCost;
      const currentProduct = summary.byProduct.get(movement.product?.name || 'Unassigned') || {
        name: movement.product?.name || 'Unassigned',
        quantity: 0,
        value: 0,
      };

      currentProduct.quantity += quantity;
      currentProduct.value += movementValue;
      summary.byProduct.set(currentProduct.name, currentProduct);

      if (movement.type === 'in' || (movement.type === 'adjustment' && Number(movement.quantity) > 0)) {
        summary.inboundQuantity += quantity;
        summary.inboundValue += movementValue;
      }

      if (movement.type === 'out' || (movement.type === 'adjustment' && Number(movement.quantity) < 0)) {
        summary.outboundQuantity += quantity;
        summary.outboundValue += movementValue;
      }
    });

    return {
      ...summary,
      topProducts: [...summary.byProduct.values()]
        .sort((left, right) => right.quantity - left.quantity)
        .slice(0, 5),
    };
  }, [movements]);

  const recentLogs = useMemo(() => (movements || []).slice(0, 10), [movements]);

  const handleRefresh = () => {
    dispatch(fetchDashboardStats());
    dispatch(fetchStockMovements());
    dispatch(fetchStockStats());
  };

  const handlePrint = () => {
    if (!reportRef.current) return;

    try {
        invoiceService.printElement({
          element: reportRef.current,
          title: `Inventory Report ${new Date().toISOString().slice(0, 10)}`,
          styles: `
            body {
              padding: 20px;
              background: #ffffff;
              color: #0f172a;
              font-family: Arial, sans-serif;
            }
            .report-print-shell {
              display: flex;
              flex-direction: column;
              gap: 20px;
            }
            .report-print-header {
              display: flex !important;
              justify-content: space-between;
              gap: 24px;
              padding-bottom: 18px;
              border-bottom: 2px solid #dbeafe;
            }
            .report-print-panel,
            .report-print-card {
              background: #ffffff;
              border: 1px solid #e2e8f0;
              border-radius: 18px;
              padding: 18px;
              break-inside: avoid;
            }
            .report-print-card-grid,
            .report-print-stats,
            .report-print-two-col {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
            }
            .report-print-stack {
              display: flex;
              flex-direction: column;
              gap: 10px;
            }
            .report-print-row {
              display: flex;
              justify-content: space-between;
              gap: 16px;
              padding: 12px 14px;
              border: 1px solid #e2e8f0;
              border-radius: 14px;
              background: #f8fafc;
            }
            .report-print-table {
              width: 100%;
              border-collapse: collapse;
            }
            .report-print-table th {
              padding: 10px 12px;
              background: #f8fafc;
              border-bottom: 1px solid #e2e8f0;
              text-align: left;
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.08em;
              color: #64748b;
            }
            .report-print-table td {
              padding: 10px 12px;
              border-bottom: 1px solid #e2e8f0;
              font-size: 12px;
              color: #334155;
              vertical-align: top;
            }
            .report-align-right {
              text-align: right;
            }
            .report-print-badge {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 999px;
              border: 1px solid #e2e8f0;
              background: #f8fafc;
              font-size: 11px;
              font-weight: 700;
              color: #475569;
            }
            .report-print-type {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 999px;
              border: 1px solid #dbeafe;
              background: #eff6ff;
              font-size: 11px;
              font-weight: 700;
              color: #1d4ed8;
            }
            .report-print-icon {
              display: none !important;
            }
            .report-print-title-xs {
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.16em;
              color: #64748b;
            }
            .report-print-title {
              margin: 0;
              font-size: 28px;
              font-weight: 700;
              color: #0f172a;
            }
            .report-print-copy {
              margin-top: 8px;
              font-size: 13px;
              line-height: 1.6;
              color: #475569;
              max-width: 760px;
            }
            .report-print-meta {
              text-align: right;
              min-width: 180px;
            }
            .report-print-date {
              margin-top: 8px;
              font-size: 14px;
              font-weight: 600;
              color: #0f172a;
            }
            .print-shell > div {
              box-shadow: none !important;
            }
          `,
      });
    } catch (error) {
      console.error('Error printing inventory report:', error);
      dispatch(showNotification({ type: 'error', message: 'Failed to print inventory report' }));
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Date', 'Product', 'Type', 'Quantity', 'Estimated Value', 'Reason', 'User'],
      ...recentLogs.map((movement) => [
        format(new Date(movement.created_at), 'yyyy-MM-dd HH:mm'),
        movement.product?.name || 'N/A',
        movement.type || 'N/A',
        movement.quantity,
        (Math.abs(Number(movement.quantity) || 0) * Number(movement.product?.cost_price || 0)).toFixed(2),
        movement.reason || '',
        movement.user?.name || 'System',
      ]),
    ];

    const csv = rows
      .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    downloadBlob(csv, `inventory-report-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    dispatch(showNotification({ type: 'success', message: 'Inventory report CSV exported successfully' }));
  };

  const handleExportPdf = async () => {
    if (!reportRef.current) return;

    try {
      setIsExportingPdf(true);
      await invoiceService.exportElementAsPdf({
        element: reportRef.current,
        filename: `inventory-report-${new Date().toISOString().slice(0, 10)}.pdf`,
        margin: [8, 8, 8, 8],
      });

      dispatch(showNotification({ type: 'success', message: 'Inventory report PDF exported successfully' }));
    } catch (error) {
      console.error('Error exporting inventory report PDF:', error);
      dispatch(showNotification({ type: 'error', message: 'Failed to export inventory report PDF' }));
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(191,219,254,0.9),_transparent_30%),linear-gradient(135deg,#ffffff_0%,#f8fbff_48%,#eef6ff_100%)] px-6 py-8 shadow-[0_24px_80px_-42px_rgba(15,23,42,0.35)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-10 top-0 h-36 w-36 rounded-full bg-cyan-200/50 blur-3xl" />
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-200/45 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-sky-700/70">Reporting Studio</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Inventory report and export center</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Review inventory valuation, low-stock alerts, and recent stock movement with export-ready reporting built for print, PDF, and CSV.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleRefresh} className="btn-secondary gap-2">
              <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button type="button" onClick={handlePrint} className="btn-secondary gap-2">
              <PrinterIcon className="h-4 w-4" />
              Print
            </button>
            <button type="button" onClick={handleExportPdf} disabled={isExportingPdf} className="btn-secondary gap-2 disabled:opacity-60">
              <DocumentArrowDownIcon className="h-4 w-4" />
              {isExportingPdf ? 'Exporting PDF...' : 'Export PDF'}
            </button>
            <button type="button" onClick={handleExportCsv} className="btn-primary gap-2">
              <ArrowDownTrayIcon className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
      </section>

      <div ref={reportRef} className="report-print-shell space-y-6 print:bg-white print:p-0">
        <section className="report-print-header hidden">
          <div>
            <p className="report-print-title-xs">Inventory Report</p>
            <h1 className="report-print-title">Inventory report and export center</h1>
            <p className="report-print-copy">
              Review inventory valuation, low-stock alerts, and recent stock movement with a clean printable report layout.
            </p>
          </div>
          <div className="report-print-meta">
            <p className="report-print-title-xs">Generated</p>
            <p className="report-print-date">
              {new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </section>

        <section className="report-print-stats grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {reportStats.map((item) => (
            <div key={item.name} className="report-print-card relative overflow-hidden rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.18)] backdrop-blur-sm">
              <div className={`absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-80 blur-2xl ${item.tint}`} />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">{item.name}</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{item.value}</p>
                  <p className="mt-2 text-sm text-slate-500">{item.note}</p>
                </div>
                <div className={`report-print-icon rounded-2xl p-3 text-white shadow-sm ${item.accent}`}>
                  <item.icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="report-print-two-col grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="report-print-panel rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.2)]">
            <div className="flex items-center gap-3">
              <div className="report-print-icon rounded-2xl bg-slate-950 p-3 text-white">
                <ClipboardDocumentListIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Movement Snapshot</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">Inbound vs outbound inventory flow</h2>
              </div>
            </div>

            <div className="report-print-card-grid mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="report-print-card rounded-[24px] bg-emerald-50 p-5 ring-1 ring-emerald-200/80">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">Inbound</p>
                <p className="mt-3 text-3xl font-bold text-emerald-900">{formatCompact(movementInsights.inboundQuantity)}</p>
                <p className="mt-2 text-sm text-emerald-700">Estimated value {formatCurrency(movementInsights.inboundValue)}</p>
              </div>
              <div className="report-print-card rounded-[24px] bg-orange-50 p-5 ring-1 ring-orange-200/80">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-700">Outbound</p>
                <p className="mt-3 text-3xl font-bold text-orange-900">{formatCompact(movementInsights.outboundQuantity)}</p>
                <p className="mt-2 text-sm text-orange-700">Estimated value {formatCurrency(movementInsights.outboundValue)}</p>
              </div>
            </div>
          </div>

          <div className="report-print-panel rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.2)]">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Top Products</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">Most active inventory items</h2>
            <div className="report-print-stack mt-5 space-y-3">
              {movementInsights.topProducts.length > 0 ? (
                movementInsights.topProducts.map((product, index) => (
                  <div key={product.name} className="report-print-row flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="report-print-badge flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                        <p className="text-xs text-slate-500">{formatCurrency(product.value)} moved</p>
                      </div>
                    </div>
                    <span className="report-print-badge rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                      {formatCompact(product.quantity)} units
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                  No movement data available yet.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="report-print-panel rounded-[30px] border border-slate-200 bg-white shadow-[0_20px_60px_-42px_rgba(15,23,42,0.2)]">
          <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Recent Logs</p>
              <h3 className="mt-1 text-xl font-semibold text-slate-950">Latest inventory activity</h3>
            </div>
            <span className="text-sm text-slate-500">
              {recentLogs.length} recent entries ready for export
            </span>
          </div>
          {recentLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="report-print-table min-w-full mb-6 divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Type</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Qty</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Est. Value</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Reason</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">User</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {recentLogs.map((movement) => {
                    const estimatedValue = Math.abs(Number(movement.quantity) || 0) * Number(movement.product?.cost_price || 0);

                    return (
                      <tr key={movement.id} className="hover:bg-slate-50/80">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {format(new Date(movement.created_at), 'MMM d, yyyy HH:mm')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                          {movement.product?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`report-print-type inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                            movement.type === 'in'
                              ? 'bg-emerald-100 text-emerald-800'
                              : movement.type === 'out'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-blue-100 text-blue-800'
                          }`}>
                            {movement.type?.toUpperCase() || 'N/A'}
                          </span>
                        </td>
                        <td className="report-align-right px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-700">
                          {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                        </td>
                        <td className="report-align-right px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-900">
                          {formatCurrency(estimatedValue)}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {movement.reason || 'No reason provided'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {movement.user?.name || 'System'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">No recent inventory activity found.</div>
          )}
        </section>
      </div>
    </div>
  );
};

export default InventoryReport;
