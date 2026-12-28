import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { formatCurrency, resolveImageUrl } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminReportsPage() {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/orders/reports?days=${days}`)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">Sales Reports</h2>
          <p className="text-sm text-espresso-400">
            Analyze revenue, discounts, and top-performing drinks over time.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-2xl border border-cream-300 bg-white p-1">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                days === d
                  ? 'bg-espresso-800 text-cream-50'
                  : 'text-espresso-500 hover:bg-cream-100'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading || !report ? (
        <LoadingSpinner label="Generating sales report..." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ['Total Revenue', formatCurrency(report.summary.totalRevenue)],
              ['Total Orders', report.summary.totalOrders],
              ['Avg Order Value', formatCurrency(report.summary.avgOrderValue)],
              ['Discounts Given', formatCurrency(report.summary.totalDiscount)],
            ].map(([label, value]) => (
              <div key={label} className="surface-card p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-espresso-400">
                  {label}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-espresso-800">{value}</p>
              </div>
            ))}
          </div>

          <div className="surface-card p-5">
            <h3 className="mb-4 font-display text-lg font-bold text-espresso-800">
              Daily Revenue ({days} Days)
            </h3>
            {report.dailySales.length === 0 ? (
              <p className="py-10 text-center text-sm text-espresso-400">
                No completed or active orders in this timeframe.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.dailySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD0" />
                    <XAxis dataKey="date" tick={{ fill: '#7B4E2D', fontSize: 11 }} />
                    <YAxis tickFormatter={(v) => `$${v}`} tick={{ fill: '#7B4E2D', fontSize: 11 }} />
                    <Tooltip
                      formatter={(val) => [formatCurrency(val), 'Revenue']}
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid #E8DDD0',
                      }}
                    />
                    <Bar dataKey="revenue" fill="#5C3A21" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="surface-card overflow-hidden lg:col-span-2">
              <div className="border-b border-cream-200 px-5 py-4">
                <h3 className="font-display text-lg font-bold text-espresso-800">
                  Best Selling Items
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-espresso-500">
                    <tr>
                      <th className="px-5 py-3">Product</th>
                      <th className="px-5 py-3">Qty Sold</th>
                      <th className="px-5 py-3 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {report.topProducts.map((p) => (
                      <tr key={p._id}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveImageUrl(p.image)}
                              alt={p.name}
                              className="h-10 w-10 rounded-xl object-cover"
                            />
                            <span className="font-bold text-espresso-800">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-espresso-600">{p.quantitySold}</td>
                        <td className="px-5 py-3 text-right font-extrabold text-espresso-800">
                          {formatCurrency(p.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="surface-card p-5">
              <h3 className="mb-4 font-display text-lg font-bold text-espresso-800">
                Status Breakdown
              </h3>
              <div className="space-y-3">
                {report.statusBreakdown.length === 0 ? (
                  <p className="text-sm text-espresso-400">No orders in this window.</p>
                ) : (
                  report.statusBreakdown.map((row) => (
                    <div
                      key={row._id}
                      className="flex items-center justify-between rounded-xl bg-cream-100 px-3.5 py-2.5"
                    >
                      <StatusBadge status={row._id} />
                      <span className="text-sm font-extrabold text-espresso-800">{row.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
