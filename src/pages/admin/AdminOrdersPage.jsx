import { useEffect, useState } from 'react';
import { Search, RefreshCw, Truck, Store } from 'lucide-react';
import api, { formatCurrency, formatDate, ORDER_STATUSES } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadOrders, 150);
    return () => clearTimeout(t);
  }, [statusFilter, search]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast(`Order updated to ${newStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingId('');
    }
  };

  const handlePaymentToggle = async (order) => {
    const nextPayment = order.paymentStatus === 'paid' ? 'pending' : 'paid';
    setUpdatingId(order._id);
    try {
      const { data } = await api.put(`/orders/${order._id}`, { paymentStatus: nextPayment });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? data.order : o)));
      showToast(`Payment marked as ${nextPayment}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">Manage Orders</h2>
          <p className="text-sm text-espresso-400">
            Track incoming drinks and update status from Pending to Completed.
          </p>
        </div>
        <button type="button" onClick={loadOrders} className="btn-secondary py-2 text-xs">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name or phone..."
            className="input-field pl-11"
          />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {['all', ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition ${
                statusFilter === status
                  ? 'border-espresso-800 bg-espresso-800 text-cream-50'
                  : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : orders.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-espresso-400">
          No orders match your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="surface-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream-200 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-base font-bold text-espresso-800">
                      {order.orderNumber}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-espresso-500">
                    <strong>{order.customerInfo?.name}</strong>
                    <span>· {order.customerInfo?.phone}</span>
                    <span>· {formatDate(order.createdAt)}</span>
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-espresso-400">
                    {order.fulfillmentType === 'delivery' ? (
                      <>
                        <Truck className="h-3.5 w-3.5 text-caramel-dark" />
                        Delivery: {order.deliveryAddress}
                      </>
                    ) : (
                      <>
                        <Store className="h-3.5 w-3.5 text-caramel-dark" />
                        Store Pickup
                      </>
                    )}
                    <span>· Payment: {order.paymentMethod.toUpperCase()}</span>
                    <button
                      type="button"
                      disabled={updatingId === order._id}
                      onClick={() => handlePaymentToggle(order)}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                        order.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      {order.paymentStatus === 'paid' ? 'Paid ✓' : 'Unpaid · Verify'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="text-lg font-extrabold text-espresso-900">
                    {formatCurrency(order.total)}
                  </div>
                  <select
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    aria-label={`Update status for ${order.orderNumber}`}
                    className="rounded-xl border border-cream-300 bg-cream-100 px-3 py-2 text-xs font-bold text-espresso-800 focus:border-caramel focus:outline-none disabled:opacity-50"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order._id}-${idx}`}
                    className="flex items-center justify-between rounded-xl bg-cream-100 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-espresso-800">
                        {item.quantity}× {item.name}
                      </span>
                      <div className="text-[11px] text-espresso-400">
                        {item.size}
                        {item.sugarLevel !== 'N/A' ? ` · Sugar ${item.sugarLevel}` : ''}
                        {item.iceLevel !== 'N/A' ? ` · ${item.iceLevel}` : ''}
                      </div>
                    </div>
                    <span className="ml-2 font-bold text-espresso-700">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
              {order.notes && (
                <p className="mt-2.5 text-xs italic text-espresso-500">Note: “{order.notes}”</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
