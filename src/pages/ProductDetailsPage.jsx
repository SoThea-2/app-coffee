import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Flame, Minus, Plus, ShoppingBag } from 'lucide-react';
import api, { formatCurrency, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const SUGAR_OPTIONS = ['0%', '25%', '50%', '75%', '100%'];
const ICE_OPTIONS = ['No Ice', 'Less Ice', 'Normal', 'Extra Ice'];

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [size, setSize] = useState('Medium');
  const [sugarLevel, setSugarLevel] = useState('75%');
  const [iceLevel, setIceLevel] = useState('Normal');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setProduct(data.product);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    const sizeObj = (product.sizes || []).find((s) => s.name === size);
    return Number(product.price) + Number(sizeObj?.priceOffset || 0);
  }, [product, size]);

  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    if (!product || !product.isAvailable) return;
    addItem(product, { size, sugarLevel, iceLevel, quantity });
    showToast(`Added ${quantity}× ${product.name} (${size}) to cart`);
    navigate('/cart');
  };

  if (loading) return <LoadingSpinner label="Loading drink details..." />;
  if (error || !product) {
    return (
      <div className="surface-card mx-auto max-w-md p-8 text-center">
        <h2 className="font-display text-xl font-bold text-espresso-800">Product not found</h2>
        <p className="mt-2 text-sm text-espresso-400">{error || 'This item is unavailable.'}</p>
        <button type="button" onClick={() => navigate('/menu')} className="btn-primary mt-5">
          Back to Menu
        </button>
      </div>
    );
  }

  const sizeOptions =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : [
          { name: 'Small', priceOffset: 0 },
          { name: 'Medium', priceOffset: 0.75 },
          { name: 'Large', priceOffset: 1.5 },
        ];

  return (
    <div className="space-y-6">
      {/* Top Back Button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-2xl border border-cream-300 bg-white px-4 py-2 text-sm font-semibold text-espresso-700 shadow-sm transition hover:bg-cream-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-espresso-600">
          {product.category?.name || 'Specialty'}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
        {/* Product Image */}
        <div className="overflow-hidden rounded-[2rem] border border-cream-300 bg-cream-200 shadow-card">
          <img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>

        {/* Customization Panel */}
        <div className="flex flex-col space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-espresso-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(product.rating || 4.8).toFixed(1)} ({product.reviewCount || 120} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {product.prepTime || '4-5 min'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-caramel" />
                {product.calories || 180} kcal
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-espresso-800">
              {product.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-espresso-500">{product.description}</p>
            <div className="mt-3 text-2xl font-extrabold text-caramel-dark">
              {formatCurrency(unitPrice)}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-espresso-600">
              Select Size
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {sizeOptions.map((opt) => {
                const active = size === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setSize(opt.name)}
                    className={`rounded-2xl border px-3 py-3 text-center transition ${
                      active
                        ? 'border-espresso-800 bg-espresso-800 text-cream-50 shadow-sm'
                        : 'border-cream-300 bg-white text-espresso-700 hover:border-caramel'
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.name}</div>
                    <div className={`text-[11px] font-medium ${active ? 'text-caramel-light' : 'text-espresso-400'}`}>
                      {opt.priceOffset > 0 ? `+${formatCurrency(opt.priceOffset)}` : 'Included'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sugar Level */}
          {product.supportsSugar !== false && (
            <div>
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-espresso-600">
                Sugar Level
              </h3>
              <div className="flex flex-wrap gap-2">
                {SUGAR_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSugarLevel(opt)}
                    className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      sugarLevel === opt
                        ? 'border-caramel bg-caramel text-white'
                        : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ice Level */}
          {product.supportsIce !== false && (
            <div>
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-espresso-600">
                Ice Level
              </h3>
              <div className="flex flex-wrap gap-2">
                {ICE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setIceLevel(opt)}
                    className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      iceLevel === opt
                        ? 'border-caramel bg-caramel text-white'
                        : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="surface-card mt-auto flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center justify-between gap-4 sm:justify-start">
              <span className="text-xs font-bold uppercase tracking-wider text-espresso-500 sm:hidden">
                Quantity
              </span>
              <div className="flex items-center gap-3 rounded-2xl border border-cream-300 bg-cream-100 p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-espresso-800 shadow-sm transition hover:bg-cream-200"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-7 text-center text-sm font-extrabold text-espresso-800">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-espresso-800 shadow-sm transition hover:bg-cream-200"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.isAvailable}
              className="btn-primary flex-1 py-3.5 text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.isAvailable
                ? `Add to Cart · ${formatCurrency(totalPrice)}`
                : 'Currently Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
