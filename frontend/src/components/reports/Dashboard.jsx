import React, { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  ArrowPathIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  BuildingStorefrontIcon,
  ChartBarSquareIcon,
  CubeIcon,
  CurrencyDollarIcon,
  DocumentChartBarIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { fetchDashboardStats } from '../../store/slices/dashboardSlice';
import { fetchStockMovements, fetchStockStats } from '../../store/slices/stockSlice';
import { fetchWarehouses } from '../../store/slices/warehouseSlice';
import { fetchSuppliers } from '../../store/slices/supplierSlice';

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
const formatCompactNumber = (value) => compactNumberFormatter.format(Number(value) || 0);

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <div className="mt-2 space-y-2">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-6 text-sm">
            <span className="flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}
            </span>
            <span className="font-semibold text-slate-900">
              {formatter ? formatter(item.value) : item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

CustomTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.arrayOf(
    PropTypes.shape({
      dataKey: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
      value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      color: PropTypes.string,
    })
  ),
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  formatter: PropTypes.func,
};

const StatCard = ({ title, value, subtitle, icon: Icon, accent, panelTint }) => (
  <div className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_80px_-36px_rgba(15,23,42,0.55)]">
    <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
    <div className={`absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-80 blur-2xl ${panelTint}`} />
    <div className="relative flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">{title}</p>
        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
        <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className={`rounded-2xl border border-white/60 p-3 text-white shadow-lg ${accent}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </div>
);

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  icon: PropTypes.elementType.isRequired,
  accent: PropTypes.string.isRequired,
  panelTint: PropTypes.string.isRequired,
};

const QuickActionCard = ({ title, description, icon: Icon, to, accent, iconBg }) => (
  <Link
    to={to}
    className="group rounded-[24px] border border-white/70 bg-white/90 p-5 shadow-[0_20px_50px_-36px_rgba(15,23,42,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_70px_-36px_rgba(15,23,42,0.55)]"
  >
    <div className={`inline-flex rounded-2xl border border-white/70 p-3 ${iconBg}`}>
      <Icon className={`h-6 w-6 ${accent}`} />
    </div>
    <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
  </Link>
);

QuickActionCard.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  to: PropTypes.string.isRequired,
  accent: PropTypes.string.isRequired,
  iconBg: PropTypes.string.isRequired,
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { stats, loading, error } = useSelector((state) => state.dashboard);
  const { movements, stats: stockStats, loading: stockLoading } = useSelector((state) => state.stock);
  const { items: warehouses, loading: warehouseLoading } = useSelector((state) => state.warehouses);
  const { items: suppliers, loading: supplierLoading } = useSelector((state) => state.suppliers);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchStockStats());
    dispatch(fetchStockMovements(1));
    dispatch(fetchWarehouses());
    dispatch(fetchSuppliers());
  }, [dispatch]);

  const inventoryFlow = useMemo(() => {
    const seed = [];

    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - index);

      seed.push({
        key: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        income: 0,
        outcome: 0,
      });
    }

    const byDay = new Map(seed.map((item) => [item.key, item]));

    (movements || []).forEach((movement) => {
      if (!movement?.created_at) return;

      const key = new Date(movement.created_at).toISOString().slice(0, 10);
      const bucket = byDay.get(key);
      if (!bucket) return;

      const quantity = Math.abs(Number(movement.quantity) || 0);
      const unitCost = Number(movement.product?.cost_price || 0);
      const movementValue = quantity * unitCost;

      if (movement.type === 'in' || (movement.type === 'adjustment' && Number(movement.quantity) > 0)) {
        bucket.income += movementValue;
      }

      if (movement.type === 'out' || (movement.type === 'adjustment' && Number(movement.quantity) < 0)) {
        bucket.outcome += movementValue;
      }
    });

    return seed;
  }, [movements]);

  const flowSummary = useMemo(() => {
    return inventoryFlow.reduce(
      (summary, item) => ({
        income: summary.income + item.income,
        outcome: summary.outcome + item.outcome,
      }),
      { income: 0, outcome: 0 }
    );
  }, [inventoryFlow]);

  const operationalOverview = useMemo(
    () => [
      {
        label: 'Products',
        value: stats?.total_products || 0,
        color: '#2563eb',
      },
      {
        label: 'Stock Units',
        value: stockStats?.total_quantity || 0,
        color: '#0f766e',
      },
      {
        label: 'Warehouses',
        value: warehouses?.length || 0,
        color: '#7c3aed',
      },
      {
        label: 'Suppliers',
        value: suppliers?.length || 0,
        color: '#ea580c',
      },
    ],
    [stats, stockStats, warehouses, suppliers]
  );

  const warehouseSpotlight = useMemo(() => {
    if (!warehouses?.length) return null;

    return [...warehouses]
      .map((warehouse) => ({
        ...warehouse,
        stockCount: warehouse.stocks?.length || 0,
      }))
      .sort((left, right) => right.stockCount - left.stockCount)[0];
  }, [warehouses]);

  const dashboardStats = [
    {
      title: 'Inventory Value',
      value: formatCurrency(stats?.inventory_value || 0),
      subtitle: 'Current stock value based on product cost',
      icon: CurrencyDollarIcon,
      accent: 'bg-slate-950',
      panelTint: 'bg-cyan-200/80',
    },
    {
      title: 'Products Count',
      value: formatCompactNumber(stats?.total_products || 0),
      subtitle: `${stats?.new_products_month || 0} added in the last 30 days`,
      icon: CubeIcon,
      accent: 'bg-blue-600',
      panelTint: 'bg-blue-200/80',
    },
    {
      title: 'Stock Units',
      value: formatCompactNumber(stockStats?.total_quantity || 0),
      subtitle: `${stockStats?.total_items || 0} stock records across all warehouses`,
      icon: ChartBarSquareIcon,
      accent: 'bg-emerald-600',
      panelTint: 'bg-emerald-200/80',
    },
    {
      title: 'Low Stock Alerts',
      value: formatCompactNumber(stats?.low_stock || 0),
      subtitle: 'Products at or below minimum stock level',
      icon: ExclamationTriangleIcon,
      accent: 'bg-amber-500',
      panelTint: 'bg-amber-200/90',
    },
  ];

  const quickActions = [
    {
      title: 'Add Product',
      description: 'Create a new SKU and seed opening stock faster.',
      icon: PlusIcon,
      to: '/products/create',
      accent: 'text-blue-700',
      iconBg: 'bg-blue-50',
    },
    {
      title: 'Review Inventory',
      description: 'Scan stock levels, low-stock items, and movement history.',
      icon: CubeIcon,
      to: '/stock',
      accent: 'text-emerald-700',
      iconBg: 'bg-emerald-50',
    },
    {
      title: 'Open Reports',
      description: 'Jump into inventory reporting and operational summaries.',
      icon: DocumentChartBarIcon,
      to: '/reports/inventory',
      accent: 'text-violet-700',
      iconBg: 'bg-violet-50',
    },
    {
      title: 'Manage Team',
      description: 'Update users, roles, and access for your warehouse staff.',
      icon: UserGroupIcon,
      to: '/users',
      accent: 'text-orange-700',
      iconBg: 'bg-orange-50',
    },
  ];

  const isRefreshing = loading || stockLoading || warehouseLoading || supplierLoading;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.55),_transparent_34%),linear-gradient(135deg,#0f172a_0%,#102a43_45%,#0b3b37_100%)] px-6 py-8 shadow-[0_30px_90px_-40px_rgba(15,23,42,0.85)] sm:px-8 lg:px-10">
        <div className="absolute inset-0">
          <div className="absolute -left-12 top-10 h-48 w-48 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-emerald-300/15 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-blue-300/10 blur-3xl" />
        </div>

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-cyan-100/80">Dashboard Overview</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Inventory pulse for {user?.name || 'your team'}.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              Track inventory value, incoming and outgoing stock movement, and the operational footprint of your products, warehouses, and suppliers in one board.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
              <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100">
                {warehouseSpotlight
                  ? `${warehouseSpotlight.name} leads with ${warehouseSpotlight.stockCount} stock records`
                  : 'Add warehouse data to unlock distribution insights'}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:w-[360px]">
            <div className="rounded-[24px] border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-300">Income Value</p>
              <p className="mt-3 text-2xl font-semibold text-white">{formatCurrency(flowSummary.income)}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-emerald-200">
                <ArrowTrendingUpIcon className="h-4 w-4" />
                Recent inbound inventory value
              </p>
            </div>
            <div className="rounded-[24px] border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-300">Outcome Value</p>
              <p className="mt-3 text-2xl font-semibold text-white">{formatCurrency(flowSummary.outcome)}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-rose-200">
                <ArrowTrendingDownIcon className="h-4 w-4" />
                Recent outbound inventory value
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Chart Board</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Income vs outcome inventory value</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                The chart uses recent stock movements and product cost price to estimate value moved in and out.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                dispatch(fetchDashboardStats());
                dispatch(fetchStockStats());
                dispatch(fetchStockMovements(1));
                dispatch(fetchWarehouses());
                dispatch(fetchSuppliers());
              }}
              className="btn-secondary gap-2 self-start"
            >
              <ArrowPathIcon className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh board
            </button>
          </div>

          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={inventoryFlow} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.03} />
                  </linearGradient>
                  <linearGradient id="outcomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={formatCompactNumber}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#059669"
                  fill="url(#incomeFill)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="outcome"
                  name="Outcome"
                  stroke="#ea580c"
                  fill="url(#outcomeFill)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Business Footprint</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Products, stock, warehouse, supplier</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            A quick comparison of the main dashboard counts that shape daily inventory operations.
          </p>

          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={operationalOverview} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={formatCompactNumber}
                />
                <Tooltip content={<CustomTooltip formatter={formatCompactNumber} />} />
                <Bar dataKey="value" radius={[14, 14, 4, 4]} name="Count">
                  {operationalOverview.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Quick Actions</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Move faster through daily work</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {quickActions.map((action) => (
              <QuickActionCard key={action.title} {...action} />
            ))}
          </div>
        </div>

        <div className="rounded-[30px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Highlights</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Operational summary</h2>

          <div className="mt-6 space-y-4">
            <div className="rounded-[24px] bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-blue-100 p-3 text-blue-700">
                  <BuildingStorefrontIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Warehouse coverage</p>
                  <p className="text-sm text-slate-500">
                    {warehouses?.length || 0} warehouse locations are active in the system.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-orange-100 p-3 text-orange-700">
                  <UserGroupIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Supplier network</p>
                  <p className="text-sm text-slate-500">
                    {suppliers?.length || 0} suppliers are currently linked to your inventory ecosystem.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                  <ArrowTrendingUpIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Inventory movement</p>
                  <p className="text-sm text-slate-500">
                    Recent flow shows {formatCurrency(flowSummary.income)} incoming and {formatCurrency(flowSummary.outcome)} outgoing inventory value.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-[24px] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                Dashboard data could not fully load: {error}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
