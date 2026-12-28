import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Sparkles, Tag, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadHome = async () => {
      try {
        const [catRes, popRes, recRes, promoRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?popular=true&available=true'),
          api.get('/products?recommended=true&available=true'),
          api.get('/discounts/active'),
        ]);
        if (!active) return;
        setCategories(catRes.data.categories || []);
        setPopular(popRes.data.products || []);
        setRecommended(recRes.data.products || []);
        setPromos(promoRes.data.discounts || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/menu?search=${encodeURIComponent(q)}` : '/menu');
  };

  const featuredPromo = promos[0];

  return (
    <div className="space-y-7">
      {/* Header Bar */}
      <header className="flex items-center justify-between gap-4">
        <div className="lg:hidden">
          <BrandLogo size="sm" showTagline />
        </div>
        <div className="hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-display text-2xl font-bold text-espresso-800">
            {isAuthenticated ? `Good to see you, ${user.name.split(' ')[0]}` : 'Crafted for your morning'}
          </h1>
        </div>
        <Link
          to={isAuthenticated ? '/profile' : '/login'}
          className="inline-flex items-center gap-2 rounded-2xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-bold text-espresso-800 shadow-sm transition hover:border-caramel"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-espresso-800 text-[11px] font-bold text-cream-50">
            {isAuthenticated ? user.name.charAt(0).toUpperCase() : 'G'}
          </span>
          <span className="hidden sm:inline">{isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}</span>
        </Link>
      </header>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-espresso-300" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search caramel latte, matcha, croissant..."
          className="w-full rounded-2xl border border-cream-300 bg-white py-3.5 pl-12 pr-28 text-sm text-espresso-800 shadow-card placeholder:text-espresso-300 focus:border-caramel focus:outline-none focus:ring-4 focus:ring-caramel/15"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-espresso-800 px-4 py-2 text-xs font-semibold text-cream-50 transition hover:bg-caramel"
        >
          Search
        </button>
      </form>

      {/* Promotional Hero Banner */}
      <section className="relative overflow-hidden rounded-[2rem] bg-espresso-900 text-cream-50 shadow-float">
        <img
          src="/images/caramel-latte.jpg"
          alt="Signature Caramel Latte"
          className="absolute right-0 top-0 h-full w-full object-cover opacity-35 sm:w-3/5 sm:opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso-900 via-espresso-900/90 to-espresso-900/20" />
        <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-caramel/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-caramel-light backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              {featuredPromo ? `Promo · ${featuredPromo.code}` : 'Roaster Special'}
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-4xl">
              {featuredPromo
                ? featuredPromo.description
                : 'Handcrafted espresso, chilled matcha & fresh croissants.'}
            </h2>
            <p className="mt-2.5 text-sm text-cream-200/85">
              Customize your size, sweetness, and ice level on every cup. Order pickup or doorstep delivery.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/menu" className="btn-accent">
                Order Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              {featuredPromo && (
                <Link
                  to="/cart"
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold tracking-wide text-cream-50 backdrop-blur hover:bg-white/20"
                >
                  <Tag className="h-3.5 w-3.5 text-caramel-light" />
                  Use code: {featuredPromo.code}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Unable to reach the coffee shop API right now ({error}). Start the backend server and MongoDB to load live menu items.
        </div>
      )}

      {/* Categories Row */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-espresso-800">Categories</h2>
          <Link to="/menu" className="inline-flex items-center gap-1 text-xs font-bold text-caramel-dark hover:underline">
            See all
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-12 w-32 shrink-0 rounded-2xl" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/menu?category=${encodeURIComponent(cat.slug)}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl border border-cream-300 bg-white px-4 py-3 text-sm font-semibold text-espresso-700 shadow-sm transition hover:-translate-y-0.5 hover:border-caramel hover:bg-cream-200"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-cream-200 text-caramel-dark">
                    <CategoryIcon name={cat.icon} className="h-4 w-4" />
                  </span>
                  {cat.name}
                </Link>
              ))}
        </div>
      </section>

      {/* Popular Drinks */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-espresso-800">Popular Drinks</h2>
            <p className="text-xs text-espresso-400">Most ordered by our neighborhood regulars</p>
          </div>
          <Link to="/menu?sort=popular" className="inline-flex items-center gap-1 text-xs font-bold text-caramel-dark hover:underline">
            View menu
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="surface-card overflow-hidden p-3">
                  <div className="skeleton aspect-square w-full rounded-2xl" />
                  <div className="skeleton mt-3 h-4 w-3/4 rounded-lg" />
                  <div className="skeleton mt-2 h-3 w-1/2 rounded-lg" />
                </div>
              ))
            : popular.slice(0, 4).map((product) => (
                <ProductCard key={product._id} product={product} compact />
              ))}
        </div>
      </section>

      {/* Recommended Products */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-espresso-800">Recommended for You</h2>
            <p className="text-xs text-espresso-400">Barista picks crafted fresh to order</p>
          </div>
          <Link to="/menu" className="inline-flex items-center gap-1 text-xs font-bold text-caramel-dark hover:underline">
            Explore all
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="surface-card overflow-hidden p-3">
                  <div className="skeleton aspect-square w-full rounded-2xl" />
                  <div className="skeleton mt-3 h-4 w-2/3 rounded-lg" />
                </div>
              ))
            : recommended.slice(0, 6).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </section>
    </div>
  );
}
