import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, ArrowRight, Loader2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register(form);
      showToast(`Account created! Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-espresso-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/iced-macchiato.jpg"
          alt="Iced Caramel Macchiato"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-900 via-espresso-900/55 to-espresso-900/40" />
        <div className="relative z-10">
          <BrandLogo dark size="md" showTagline />
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-caramel-light">
            Join Our Club
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-cream-50">
            Fresh coffee, ordered your way.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream-200/90">
            Save your delivery address, customize every cup, and track live order preparation from pickup to doorstep.
          </p>
        </div>
      </div>

      <div className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center lg:hidden">
            <Link to="/home">
              <BrandLogo size="md" showTagline />
            </Link>
          </div>

          <div className="surface-card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
                Create account
              </h1>
              <p className="mt-1 text-sm text-espresso-400">
                Start ordering handcrafted drinks in seconds.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Alex Morgan"
                    className="input-field pl-11"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@example.com"
                    className="input-field pl-11"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="+1 555 000 0000"
                    className="input-field pl-11"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                    <input
                      type="password"
                      value={form.password}
                      onChange={update('password')}
                      placeholder="Min 6 chars"
                      className="input-field pl-11"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-espresso-600">
                    Confirm
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={update('confirmPassword')}
                      placeholder="Repeat password"
                      className="input-field pl-11"
                    />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3.5">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-espresso-500">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-caramel-dark hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
