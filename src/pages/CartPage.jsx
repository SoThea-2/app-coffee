import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, X, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { formatCurrency, resolveImageUrl } from '../services/api';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const {
    items,
    subtotal,
    discountAmount,
    total,
    appliedDiscount,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [activePromos, setActivePromos] = useState([]);

  useEffect(() => {
    api
      .get('/discounts/active')
      .then(({ data }) => setActivePromos(data.discounts || []))
      .catch(() => {});
  }, []);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const res = await applyPromoCode(promoInput);
      showToast(`Promo ${res.discount.code} applied! Saved ${formatCurrency(res.discountAmount)}`);
      setPromoInput('');
    } catch (err) {
      setPromoError(err.message);
    } finally {
      setPromoLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">Your Order</p>
          <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
            Shopping Cart
          </h1>
        </div>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add a freshly pulled espresso, iced matcha, or buttery croissant to get started."
          actionLabel="Browse Coffee Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">Your Order</p>
          <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
            Shopping Cart
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 transition hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Item List */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.cartKey}
              className="surface-card flex items-center gap-3.5 p-3.5 sm:gap-4 sm:p-4"
            >
              <img
                src={resolveImageUrl(item.image)}
                alt={item.name}
                className="h-20 w-20 shrink-0 rounded-2xl bg-cream-200 object-cover sm:h-24 sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-espresso-800 sm:text-base">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-espresso-400">
                      {item.size}
                      {item.sugarLevel !== 'N/A' ? ` · Sugar ${item.sugarLevel}` : ''}
                      {item.iceLevel !== 'N/A' ? ` · ${item.iceLevel}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartKey)}
                    className="rounded-xl p-1.5 text-espresso-300 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-base font-extrabold text-espresso-800">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                  <div className="flex items-center gap-2 rounded-xl border border-cream-300 bg-cream-100 p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartKey, -1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-espresso-800 shadow-sm hover:bg-cream-200"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-espresso-800">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartKey, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-espresso-800 shadow-sm hover:bg-cream-200"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-1">
          <div className="surface-card sticky top-6 space-y-5 p-5">
            <h2 className="font-display text-lg font-bold text-espresso-800">Order Summary</h2>

            {/* Promo Code Form */}
            <div>
              {appliedDiscount ? (
                <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    <span>
                      <strong>{appliedDiscount.code}</strong> applied
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="rounded-lg p-1 hover:bg-emerald-100"
                    aria-label="Remove promo code"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value.toUpperCase());
                        setPromoError('');
                      }}
                      placeholder="Enter promo code"
                      className="input-field py-2.5 text-xs uppercase"
                    />
                    <button
                      type="submit"
                      disabled={promoLoading}
                      className="btn-secondary shrink-0 px-4 py-2.5 text-xs"
                    >
                      {promoLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                  {promoError && <p className="text-xs font-medium text-rose-600">{promoError}</p>}
                  {activePromos.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-espresso-400">
                      <span>Available:</span>
                      {activePromos.slice(0, 3).map((promo) => (
                        <button
                          key={promo._id}
                          type="button"
                          onClick={() => setPromoInput(promo.code)}
                          className="rounded-lg border border-cream-300 bg-cream-100 px-2 py-0.5 font-bold text-caramel-dark hover:border-caramel"
                        >
                          {promo.code}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )}
            </div>

            <div className="space-y-2.5 border-t border-cream-300 pt-4 text-sm">
              <div className="flex justify-between text-espresso-500">
                <span>Subtotal</span>
                <span className="font-semibold text-espresso-800">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-espresso-500">
                <span>Discount</span>
                <span className="font-semibold text-emerald-700">
                  -{formatCurrency(discountAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-cream-300 pt-3 text-base font-extrabold text-espresso-800">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3.5"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/menu"
              className="block text-center text-xs font-bold text-espresso-500 hover:text-caramel-dark hover:underline"
            >
              + Add more items
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
