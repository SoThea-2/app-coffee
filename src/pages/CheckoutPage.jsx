import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Store,
  Truck,
  Banknote,
  QrCode,
  CheckCircle2,
  Loader2,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import api, { formatCurrency, resolveImageUrl } from '../services/api';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, discountAmount, appliedDiscount, clearCart } = useCart();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState('pickup');
  const [paymentMethod, setPaymentMethod] = useState(
    settings.enableCashPayment ? 'cash' : 'qr'
  );
  const [customerInfo, setCustomerInfo] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (paymentMethod === 'cash' && !settings.enableCashPayment && settings.enableQrPayment) {
      setPaymentMethod('qr');
    } else if (paymentMethod === 'qr' && !settings.enableQrPayment && settings.enableCashPayment) {
      setPaymentMethod('cash');
    }
  }, [settings.enableCashPayment, settings.enableQrPayment, paymentMethod]);

  const baseFee = Number(settings.deliveryFee ?? 1.5);
  const qualifiesFreeDelivery =
    settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold;
  const deliveryFee = fulfillmentType === 'delivery' ? (qualifiesFreeDelivery ? 0 : baseFee) : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!customerInfo.name.trim() || !customerInfo.phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((item) => ({
          productId: item.productId,
          size: item.size,
          sugarLevel: item.sugarLevel,
          iceLevel: item.iceLevel,
          quantity: item.quantity,
        })),
        customerInfo,
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : '',
        paymentMethod,
        discountCode: appliedDiscount?.code || '',
        notes,
      };
      const { data } = await api.post('/orders', payload);
      clearCart();
      setConfirmedOrder(data.order);
      showToast(`Order ${data.order.orderNumber} placed!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <div className="surface-card p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Order Received
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-espresso-800">
            Thank you for your order!
          </h1>
          <p className="mt-2 text-sm text-espresso-500">
            Order <strong className="text-espresso-800">{confirmedOrder.orderNumber}</strong> has
            been submitted to {settings.storeName}.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl border border-cream-300 bg-cream-100 p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-espresso-500">Fulfillment</span>
              <span className="font-bold capitalize text-espresso-800">
                {confirmedOrder.fulfillmentType}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-500">Payment</span>
              <span className="font-bold uppercase text-espresso-800">
                {confirmedOrder.paymentMethod === 'qr' ? 'QR Payment' : 'Cash'} (
                {confirmedOrder.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between border-t border-cream-300 pt-2 text-sm">
              <span className="font-bold text-espresso-700">Total Amount</span>
              <span className="font-extrabold text-espresso-900">
                {formatCurrency(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link to="/orders" className="btn-primary flex-1">
              Track Order
            </Link>
            <Link to="/home" className="btn-secondary flex-1">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="surface-card mx-auto max-w-md p-8 text-center">
        <h2 className="font-display text-xl font-bold text-espresso-800">Nothing to checkout</h2>
        <p className="mt-2 text-sm text-espresso-400">Your shopping cart is currently empty.</p>
        <Link to="/menu" className="btn-primary mt-5">
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="rounded-xl border border-cream-300 bg-white p-2 text-espresso-700 hover:bg-cream-200"
          aria-label="Back to cart"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
            Final Step
          </p>
          <h1 className="font-display text-2xl font-bold text-espresso-800">Checkout</h1>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleConfirmOrder} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Fulfillment Toggle */}
          <section className="surface-card p-5">
            <h2 className="mb-3 font-display text-base font-bold text-espresso-800">
              Pickup or Delivery
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`flex items-center justify-center gap-2.5 rounded-2xl border p-4 text-sm font-bold transition ${
                  fulfillmentType === 'pickup'
                    ? 'border-espresso-800 bg-espresso-800 text-cream-50 shadow-sm'
                    : 'border-cream-300 bg-cream-100 text-espresso-600 hover:border-caramel'
                }`}
              >
                <Store className="h-5 w-5" />
                Pickup (Free)
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`flex items-center justify-center gap-2.5 rounded-2xl border p-4 text-sm font-bold transition ${
                  fulfillmentType === 'delivery'
                    ? 'border-espresso-800 bg-espresso-800 text-cream-50 shadow-sm'
                    : 'border-cream-300 bg-cream-100 text-espresso-600 hover:border-caramel'
                }`}
              >
                <Truck className="h-5 w-5" />
                {qualifiesFreeDelivery
                  ? 'Delivery (Free)'
                  : `Delivery (+${formatCurrency(baseFee)})`}
              </button>
            </div>
            {settings.freeDeliveryThreshold > 0 && !qualifiesFreeDelivery && (
              <p className="mt-2.5 text-xs text-espresso-400">
                Add{' '}
                <strong className="text-caramel-dark">
                  {formatCurrency(settings.freeDeliveryThreshold - subtotal)}
                </strong>{' '}
                more for free delivery.
              </p>
            )}
          </section>

          {/* Customer Information */}
          <section className="surface-card space-y-4 p-5">
            <h2 className="font-display text-base font-bold text-espresso-800">
              Customer Information
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">Full Name</label>
                <input
                  type="text"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo((p) => ({ ...p, name: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo((p) => ({ ...p, phone: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>
            </div>

            {fulfillmentType === 'delivery' ? (
              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">
                  Delivery Address
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-espresso-300" />
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street address, apartment/floor, landmark..."
                    className="input-field pl-11"
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-cream-300 bg-cream-100 p-3.5 text-xs text-espresso-600">
                <strong className="text-espresso-800">Pickup Location:</strong>{' '}
                {settings.storeName} · {settings.address}. Ready in ~
                {settings.estimatedPickupMinutes || 10} minutes.
                {settings.openingHours && (
                  <span className="mt-1 block text-espresso-400">{settings.openingHours}</span>
                )}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. extra hot, oat milk preference, leave at lobby..."
                className="input-field"
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="surface-card space-y-4 p-5">
            <h2 className="font-display text-base font-bold text-espresso-800">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {settings.enableCashPayment && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === 'cash'
                      ? 'border-caramel bg-caramel/10 text-espresso-900'
                      : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso-800 text-cream-50">
                    <Banknote className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">Cash</div>
                    <div className="text-xs text-espresso-400">Pay on pickup or delivery</div>
                  </div>
                </button>
              )}

              {settings.enableQrPayment && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('qr')}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    paymentMethod === 'qr'
                      ? 'border-caramel bg-caramel/10 text-espresso-900'
                      : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-caramel text-white">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">QR Payment</div>
                    <div className="text-xs text-espresso-400">Mobile bank transfer</div>
                  </div>
                </button>
              )}
            </div>

            {paymentMethod === 'qr' && (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-caramel/50 bg-cream-100 p-5 text-center sm:flex-row sm:text-left">
                {settings.qrImage ? (
                  <img
                    src={resolveImageUrl(settings.qrImage)}
                    alt={`${settings.qrMerchantName} payment QR`}
                    className="h-36 w-36 shrink-0 rounded-2xl border border-cream-300 bg-white object-contain p-1.5 shadow-sm"
                  />
                ) : (
                  <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl border border-cream-300 bg-white p-3 text-center text-espresso-400">
                    <QrCode className="h-8 w-8 text-caramel-dark" />
                    <span className="mt-1 text-[10px] font-semibold">QR pending setup</span>
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-espresso-800">
                    Transfer {formatCurrency(grandTotal)} to {settings.qrMerchantName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-espresso-500">
                    {settings.qrPaymentInstructions}
                  </p>
                  {!settings.qrImage && (
                    <p className="mt-2 text-[11px] font-semibold text-amber-700">
                      Store owner: upload your real bank / KHQR image in Admin → Store Settings.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-1">
          <div className="surface-card sticky top-6 space-y-4 p-5">
            <h2 className="font-display text-lg font-bold text-espresso-800">
              Order Items ({items.length})
            </h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.cartKey} className="flex items-center gap-3 text-xs">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-espresso-800">
                      {item.quantity}× {item.name}
                    </div>
                    <div className="text-espresso-400">{item.size}</div>
                  </div>
                  <div className="font-bold text-espresso-800">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-cream-300 pt-3.5 text-sm">
              <div className="flex justify-between text-espresso-500">
                <span>Subtotal</span>
                <span className="font-semibold text-espresso-800">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-espresso-500">
                  <span>Discount ({appliedDiscount?.code})</span>
                  <span className="font-semibold text-emerald-700">
                    -{formatCurrency(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-espresso-500">
                <span>Delivery Fee</span>
                <span className="font-semibold text-espresso-800">
                  {deliveryFee > 0 ? formatCurrency(deliveryFee) : 'Free'}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-cream-300 pt-3 text-base font-extrabold text-espresso-800">
                <span>Total</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-accent w-full py-3.5">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>Confirm Order · {formatCurrency(grandTotal)}</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
