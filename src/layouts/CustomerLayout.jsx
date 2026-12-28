import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Coffee,
  ShoppingBag,
  ReceiptText,
  User,
  LayoutDashboard,
  LogOut,
  LogIn,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import InstallAppBanner from '../components/InstallAppBanner';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/menu', label: 'Menu', icon: Coffee },
  { to: '/cart', label: 'Cart', icon: ShoppingBag, showBadge: true },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function CustomerLayout() {
  const { itemCount } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const hideBottomBar = location.pathname.startsWith('/product/') || location.pathname === '/checkout';

  return (
    <div className="min-h-screen bg-cream-100 lg:flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-cream-300 lg:bg-white lg:px-5 lg:py-6">
        <Link to="/home" className="mb-8 px-1">
          <BrandLogo showTagline />
        </Link>

        <nav className="flex flex-1 flex-col gap-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, showBadge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-espresso-800 text-cream-50 shadow-card'
                    : 'text-espresso-600 hover:bg-cream-200 hover:text-espresso-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                {label}
              </span>
              {showBadge && itemCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-caramel px-1.5 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </NavLink>
          ))}

          {isAdmin && (
            <Link
              to="/admin"
              className="mt-4 flex items-center gap-3 rounded-2xl border border-caramel/30 bg-caramel/10 px-4 py-3 text-sm font-semibold text-caramel-dark transition hover:bg-caramel hover:text-white"
            >
              <LayoutDashboard className="h-5 w-5" />
              Admin Panel
            </Link>
          )}
        </nav>

        <div className="mt-auto rounded-2xl border border-cream-300 bg-cream-100 p-3.5">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-espresso-800 font-bold text-cream-50">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-espresso-800">{user?.name}</div>
                <div className="truncate text-xs capitalize text-espresso-400">{user?.role}</div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Logout"
                className="rounded-xl p-2 text-espresso-500 transition hover:bg-white hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary w-full py-2.5 text-xs">
              <LogIn className="h-4 w-4" />
              Sign In / Register
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className={`mx-auto w-full max-w-6xl flex-1 px-4 pt-4 sm:px-6 lg:px-10 lg:py-8 ${hideBottomBar ? 'pb-10' : 'pb-28 lg:pb-10'}`}>
          <InstallAppBanner />
          <Outlet />
        </main>
      </div>

      {/* Mobile / Tablet Bottom Navigation Bar */}
      {!hideBottomBar && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-300/90 bg-white/95 backdrop-blur-md pb-safe lg:hidden">
          <div className="mx-auto grid max-w-lg grid-cols-5 px-2 py-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon, showBadge }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold transition-all ${
                    isActive ? 'text-espresso-800' : 'text-espresso-300 hover:text-espresso-600'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`relative flex h-8 w-12 items-center justify-center rounded-xl transition-all ${
                        isActive ? 'bg-espresso-800 text-cream-50 shadow-sm' : ''
                      }`}
                    >
                      <Icon className="h-[19px] w-[19px]" />
                      {showBadge && itemCount > 0 && (
                        <span
                          className={`absolute -right-0.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                            isActive ? 'bg-caramel text-white' : 'bg-espresso-800 text-cream-50'
                          }`}
                        >
                          {itemCount}
                        </span>
                      )}
                    </div>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
