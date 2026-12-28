import { Link } from 'react-router-dom';
import { Plus, Star, Clock } from 'lucide-react';
import { formatCurrency, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product, compact = false }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.isAvailable) return;
    addItem(product, { size: 'Medium', sugarLevel: '100%', iceLevel: 'Normal', quantity: 1 });
    showToast(`Added ${product.name} to cart`);
  };

  return (
    <Link
      to={`/product/${product._id}`}
      className="group surface-card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className={`relative overflow-hidden bg-cream-200 ${compact ? 'aspect-[4/3]' : 'aspect-square'}`}>
        <img
          src={resolveImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-bold text-espresso-800 shadow-sm backdrop-blur">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {Number(product.rating || 4.8).toFixed(1)}
        </div>
        {product.isPopular && (
          <div className="absolute right-2.5 top-2.5 rounded-full bg-espresso-800/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-cream-50 backdrop-blur">
            Popular
          </div>
        )}
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso-900/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-espresso-800">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-espresso-400">
          <span className="truncate">{product.category?.name || 'Coffee'}</span>
          {!compact && (
            <span className="inline-flex shrink-0 items-center gap-1">
              <Clock className="h-3 w-3" />
              {product.prepTime || '4 min'}
            </span>
          )}
        </div>
        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-espresso-800 sm:text-[15px]">
          {product.name}
        </h3>
        {!compact && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-espresso-400">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-wide text-espresso-300 block leading-none">
              From
            </span>
            <span className="text-base font-extrabold text-espresso-800">
              {formatCurrency(product.price)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!product.isAvailable}
            aria-label={`Quick add ${product.name}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-espresso-800 text-cream-50 shadow-sm transition-all hover:bg-caramel active:scale-95 disabled:opacity-40"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </Link>
  );
}
