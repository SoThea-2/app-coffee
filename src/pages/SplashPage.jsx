import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SplashPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(isAuthenticated && isAdmin ? '/admin' : '/home', { replace: true });
    }, 2400);
    return () => clearTimeout(timer);
  }, [navigate, isAuthenticated, isAdmin]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-espresso-900 px-6 py-12 text-cream-50">
      {/* Warm radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-caramel/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-[320px] w-[320px] rounded-full bg-espresso-600/35 blur-3xl" />

      <div className="h-6" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Animated Steam Logo */}
        <div className="relative mb-6 flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/15 bg-espresso-800 shadow-float">
          <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden="true">
            <path
              className="animate-steam"
              d="M22 18c0-3.5 3.5-3.5 3.5-7"
              stroke="#E3A978"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              className="animate-steam"
              style={{ animationDelay: '0.45s' }}
              d="M32 18c0-3.5 3.5-3.5 3.5-7"
              stroke="#E3A978"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M16 25h28v13a14 14 0 0 1-14 14 14 14 0 0 1-14-14V25Z"
              fill="#FAF6F1"
            />
            <path
              d="M44 29h4.5a5.5 5.5 0 0 1 0 11H44"
              stroke="#C87D4B"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-caramel-light">
          Specialty Roastery
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-cream-50 sm:text-5xl">
          Brew &amp; Bean
        </h1>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream-200/85">
          Crafted espresso, chilled matcha, and flaky morning pastries delivered warm to your day.
        </p>

        {/* Loading bar */}
        <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-full origin-left animate-progress rounded-full bg-gradient-to-r from-caramel to-caramel-light" />
        </div>
        <span className="mt-3 text-xs font-medium text-cream-300/80">
          Brewing your fresh menu...
        </span>
      </div>

      <button
        type="button"
        onClick={() => navigate('/home', { replace: true })}
        className="relative z-10 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold text-cream-50 backdrop-blur transition hover:bg-white/20"
      >
        Explore Menu
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
