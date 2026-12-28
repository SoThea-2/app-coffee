import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Coffee,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const { stats, salesChart, recentOrders, topProducts, statusCounts } = data;

  const statCards = [
    {
      label: 'Total Sales',
      value: formatCurrency(stats.totalSales),
      sub: `Avg ${formatCurrency(stats.avgOrderValue)} / order`,
      icon: DollarSign,
      color: 'bg-espresso-800 text-cream-50',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: `${statusCounts.Pending || 0} pending review`,
      icon: ShoppingBag,
      color: 'bg-caramel text-white',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      sub: `${stats.activeDiscounts} active promos`,
      icon: Users,
      color: 'bg-emerald-700 text-white',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts,
      sub: `Across ${stats.totalCategories} categories`,
      icon: Coffee,
      color: 'bg-amber-700 text-white',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">
            Dashboard Overview
          </h2>
          <p className="text-sm text-espresso-400">
            Live snapshot of your coffee shop revenue, orders, and popular drinks.
          </p>
        </div>
        <Link to="/admin/products" className="btn-primary py-2.5 text-xs">
          + Manage Products
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="surface-card flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-espresso-400">
                {label}
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-espresso-800">{value}</p>
              <p className="mt-1 text-xs font-medium text-espresso-400">{sub}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart & Top Products */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-espresso-800">
                Last 7 Days Revenue
              </h3>
              <p className="text-xs text-espresso-400">Excluding cancelled orders</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" />
              Live
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChart}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C87D4B" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#C87D4B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD0" />
                <XAxis dataKey="label" tick={{ fill: '#7B4E2D', fontSize: 12 }} />
                <YAxis
                  tickFormatter={(v) => `$${v}`}
                  tick={{ fill: '#7B4E2D', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Sales']}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E8DDD0',
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#C87D4B"
                  strokeWidth={3}
                  fill="url(#salesFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="surface-card flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-espresso-800">Top Selling</h3>
            <Link to="/admin/reports" className="text-xs font-bold text-caramel-dark hover:underline">
              Full Report
            </Link>
          </div>
          <div className="space-y-3.5">
            {topProducts.length === 0 ? (
              <p className="text-sm text-espresso-400">No sales data yet.</p>
            ) : (
              topProducts.map((item) => (
                <div key={item._id} className="flex items-center gap-3">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="h-11 w-11 shrink-0 rounded-xl bg-cream-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-espresso-800">{item.name}</div>
                    <div className="text-xs text-espresso-400">{item.sold} cups sold</div>
                  </div>
                  <div className="text-sm font-extrabold text-espresso-800">
                    {formatCurrency(item.revenue)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
          <h3 className="font-display text-lg font-bold text-espresso-800">Recent Orders</h3>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-caramel-dark hover:underline"
          >
            Manage all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-espresso-500">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-cream-100/60">
                  <td className="px-5 py-3.5 font-bold text-espresso-800">{order.orderNumber}</td>
                  <td className="px-5 py-3.5 text-espresso-700">
                    {order.customerInfo?.name || order.user?.name || 'Customer'}
                  </td>
                  <td className="px-5 py-3.5 capitalize text-espresso-500">
                    {order.fulfillmentType}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-espresso-800">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-espresso-400">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
