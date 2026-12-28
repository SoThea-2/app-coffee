import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  LogOut,
  LayoutDashboard,
  Save,
  Loader2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, isAdmin, updateProfile, changePassword, deleteAccount, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm.');
      return;
    }
    setDeleting(true);
    try {
      await deleteAccount(deletePassword);
      showToast('Your account has been permanently deleted.', 'info');
      navigate('/home', { replace: true });
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await updateProfile(profileForm);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-dark">
            Account Settings
          </p>
          <h1 className="font-display text-2xl font-bold text-espresso-800 sm:text-3xl">
            My Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {/* Identity Banner */}
      <div className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-espresso-800 font-display text-2xl font-bold text-cream-50">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-espresso-800">{user?.name}</h2>
            <p className="text-sm text-espresso-400">{user?.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-0.5 text-[11px] font-bold capitalize text-espresso-700">
              <ShieldCheck className="h-3 w-3 text-caramel-dark" />
              {user?.role} account
            </span>
          </div>
        </div>

        {isAdmin && (
          <Link to="/admin" className="btn-accent">
            <LayoutDashboard className="h-4 w-4" />
            Open Admin Dashboard
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Profile */}
        <form onSubmit={handleSaveProfile} className="surface-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-caramel-dark" />
            <h3 className="font-display text-lg font-bold text-espresso-800">
              Personal Information
            </h3>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">Full Name</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">Email Address</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="input-field cursor-not-allowed bg-cream-100 text-espresso-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">Phone Number</label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              Default Delivery Address
            </label>
            <textarea
              rows={2}
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Save your address for faster checkout..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={profileSaving} className="btn-primary w-full">
            {profileSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </form>

        {/* Change Password */}
        <form onSubmit={handleChangePassword} className="surface-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-caramel-dark" />
            <h3 className="font-display text-lg font-bold text-espresso-800">Change Password</h3>
          </div>

          {pwError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {pwError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              Current Password
            </label>
            <input
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">New Password</label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              placeholder="At least 6 characters"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              Confirm New Password
            </label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <button type="submit" disabled={pwSaving} className="btn-secondary w-full py-3">
            {pwSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Update Password
          </button>
        </form>
      </div>

      {/* Delete Account (App Store & Google Play Compliance) */}
      <div className="surface-card border-rose-200 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-rose-700">Delete Account</h3>
            <p className="text-xs text-espresso-500">
              Permanently remove your profile and sign-in credentials from {user?.email}.
            </p>
          </div>
          {!deleteOpen && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete My Account
            </button>
          )}
        </div>

        {deleteOpen && (
          <form onSubmit={handleDeleteAccount} className="mt-4 space-y-3 border-t border-rose-100 pt-4">
            {deleteError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {deleteError}
              </div>
            )}
            <p className="text-xs text-espresso-600">
              Enter your current password to confirm permanent account deletion. This action cannot
              be undone.
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter current password"
                className="input-field flex-1"
                required
              />
              <button
                type="submit"
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeletePassword('');
                  setDeleteError('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
