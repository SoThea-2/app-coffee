import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/home';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      if (user.role === 'admin' && !location.state?.from) {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-2">
      {/* Left visual panel on desktop */}
      <div className="relative hidden overflow-hidden bg-espresso-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/caramel-latte.jpg"
          alt="Fresh Caramel Velvet Latte"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-espresso-900/55 to-espresso-900/40" />
        <div className="relative z-10">
          <BrandLogo dark size="md" showTagline />
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-light">
            Morning Ritual
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-cream-50">
            Your favorite roast is just a tap away.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream-200/90">
            Customize size, sugar, and ice levels, track orders live, and unlock member-only coffee rewards.
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Link to="/home">
              <BrandLogo size="md" showTagline />
            </Link>
          </div>

          <div className="surface-card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
                Welcome back
              </h1>
              <p className="mt-1 text-sm text-espresso-400">
                Sign in to order coffee, track status, or manage your cafe.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-11"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pl-11 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-espresso-400 hover:text-espresso-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-espresso-500">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-bold text-caramel-dark hover:underline">
                Create account
              </Link>
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-espresso-400">
            <Link to="/home" className="hover:text-espresso-700 hover:underline">
              Continue browsing menu as guest
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
