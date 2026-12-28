import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Coffee, X } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import EmptyState from '../components/EmptyState';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'popular';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (search.trim()) params.set('search', search.trim());
        if (sort) params.set('sort', sort);
        const { data } = await api.get(`/products?${params.toString()}`);
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, search, sort]);

  const handleCategoryClick = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
            Freshly Crafted
          </p>
          <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
            Our Coffee Menu
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-espresso-400" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-espresso-700 focus:border-caramel focus:outline-none"
          >
            <option value="popular">Popular First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Hot Coffee, Ice Coffee, Green Tea, Milk Tea, Bakery..."
          className="input-field pl-11 pr-10 shadow-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-espresso-400 hover:bg-cream-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => handleCategoryClick('all')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
            selectedCategory === 'all'
              ? 'border-espresso-800 bg-espresso-800 text-cream-50 shadow-sm'
              : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
          }`}
        >
          All Items
        </button>
        {categories.map((cat) => {
          const active = selectedCategory === cat.slug || selectedCategory === cat._id;
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-espresso-800 bg-espresso-800 text-cream-50 shadow-sm'
                  : 'border-cream-300 bg-white text-espresso-600 hover:border-caramel'
              }`}
            >
              <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
              {cat.name}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Results Count */}
      {!loading && !error && (
        <p className="text-xs font-semibold text-espresso-400">
          Showing {products.length} {products.length === 1 ? 'item' : 'items'}
        </p>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="surface-card overflow-hidden p-3">
              <div className="skeleton aspect-square w-full rounded-2xl" />
              <div className="skeleton mt-3 h-4 w-3/4 rounded-lg" />
              <div className="skeleton mt-2 h-3 w-1/2 rounded-lg" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Coffee}
          title="No drinks found"
          description="Try another search term or switch back to all categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            handleCategoryClick('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
