import { useEffect, useState } from 'react';
import { ReceiptText, Truck, Store, RefreshCw } from 'lucide-react';
import api, { formatCurrency, formatDate, resolveImageUrl } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
            Track &amp; Reorder
          </p>
          <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
            Order History
          </h1>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="btn-secondary py-2 text-xs"
          title="Refresh orders"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No orders yet"
          description="Once you place a coffee order, you can track its live status right here."
          actionLabel="Order First Drink"
          actionTo="/menu"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order._id} className="surface-card overflow-hidden p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 pb-3.5">
                <div>
                  <div className="text-sm font-extrabold text-espresso-800">
                    {order.orderNumber}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-espresso-400">
                    <span>{formatDate(order.createdAt)}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 capitalize">
                      {order.fulfillmentType === 'delivery' ? (
                        <Truck className="h-3 w-3" />
                      ) : (
                        <Store className="h-3 w-3" />
                      )}
                      {order.fulfillmentType}
                    </span>
                    <span>·</span>
                    <span className="uppercase">{order.paymentMethod}</span>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="mt-3.5 space-y-2.5">
                {order.items.map((item, idx) => (
                  <div key={`${order._id}-${idx}`} className="flex items-center gap-3 text-sm">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-xl bg-cream-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold text-espresso-800">
                        {item.quantity}× {item.name}
                      </div>
                      <div className="text-xs text-espresso-400">
                        {item.size}
                        {item.sugarLevel && item.sugarLevel !== 'N/A'
                          ? ` · Sugar ${item.sugarLevel}`
                          : ''}
                        {item.iceLevel && item.iceLevel !== 'N/A' ? ` · ${item.iceLevel}` : ''}
                      </div>
                    </div>
                    <div className="text-sm font-bold text-espresso-800">
                      {formatCurrency(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-3.5">
                <div className="text-xs text-espresso-500">
                  {order.discountCode ? (
                    <span>
                      Promo <strong>{order.discountCode}</strong> saved{' '}
                      <span className="font-semibold text-emerald-700">
                        {formatCurrency(order.discountAmount)}
                      </span>
                    </span>
                  ) : (
                    <span>{order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)</span>
                  )}
                </div>
                <div className="text-base font-extrabold text-espresso-900">
                  Total: {formatCurrency(order.total)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
