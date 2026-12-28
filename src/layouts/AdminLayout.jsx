import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Coffee,
  Tags,
  ReceiptText,
  Users,
  Percent,
  BarChart3,
  Settings,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Coffee },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/discounts', label: 'Discounts', icon: Percent },
  { to: '/admin/reports', label: 'Sales Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Store Settings', icon: Settings },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderLinks = () => (
    <nav className="flex flex-1 flex-col gap-1">
      {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
              isActive
                ? 'bg-caramel text-white shadow-sm'
                : 'text-cream-200 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:bg-espresso-800 lg:px-5 lg:py-6">
        <div className="mb-8 px-1">
          <BrandLogo dark showTagline />
        </div>
        {renderLinks()}
        <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
          <Link
            to="/home"
            className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-cream-200 transition hover:bg-white/10 hover:text-white"
          >
            <Store className="h-[18px] w-[18px]" />
            View Customer App
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-espresso-900/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[82vw] flex-col bg-espresso-800 px-5 py-6 shadow-float">
            <div className="mb-7 flex items-center justify-between">
              <BrandLogo dark size="sm" showTagline />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-xl p-2 text-cream-200 hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks()}
            <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
              <Link
                to="/home"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-cream-200 hover:bg-white/10"
              >
                <Store className="h-[18px] w-[18px]" />
                View Customer App
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/15"
              >
                <LogOut className="h-[18px] w-[18px]" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-cream-300 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-cream-300 p-2 text-espresso-700 hover:bg-cream-200 lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
                Admin Dashboard
              </p>
              <h1 className="text-sm font-bold text-espresso-800 sm:text-base">
                Brew &amp; Bean Operations
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/home" className="btn-secondary hidden py-2 text-xs sm:inline-flex">
              <Store className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <div className="flex items-center gap-2.5 rounded-2xl border border-cream-300 bg-cream-100 py-1.5 pl-1.5 pr-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-espresso-800 text-xs font-bold text-cream-50">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="hidden leading-tight sm:block">
                <div className="text-xs font-bold text-espresso-800">{user?.name}</div>
                <div className="text-[10px] font-medium text-espresso-400">Administrator</div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
