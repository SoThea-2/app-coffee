import { useEffect, useState } from 'react';
import { Search, Trash2, Shield } from 'lucide-react';
import api, { formatCurrency, formatDate } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCustomersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const { data } = await api.get(`/users${q}`);
      setUsers(data.users || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadUsers, 180);
    return () => clearTimeout(t);
  }, [search]);

  const toggleActive = async (u) => {
    try {
      const { data } = await api.put(`/users/${u._id}`, { isActive: !u.isActive });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, isActive: data.user.isActive } : x)));
      showToast(`Account ${data.user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'customer' : 'admin';
    try {
      const { data } = await api.put(`/users/${u._id}`, { role: nextRole });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, role: data.user.role } : x)));
      showToast(`Updated role to ${data.user.role}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete user "${u.name}"?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      setUsers((prev) => prev.filter((x) => x._id !== u._id));
      showToast('User deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-espresso-800">Manage Customers</h2>
        <p className="text-sm text-espresso-400">
          Review registered accounts, lifetime spend, roles, and account status.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or phone..."
          className="input-field pl-11"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-espresso-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Total Spent</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr key={u._id} className="hover:bg-cream-100/60">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-espresso-800">{u.name}</div>
                        <div className="text-xs text-espresso-400">{u.email}</div>
                        <div className="text-[10px] text-espresso-300">
                          Joined {formatDate(u.createdAt, false)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-espresso-600">{u.phone}</td>
                      <td className="px-5 py-3.5 font-semibold text-espresso-800">
                        {u.orderCount || 0}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold text-espresso-800">
                        {formatCurrency(u.totalSpent || 0)}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => toggleRole(u)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                            u.role === 'admin'
                              ? 'bg-espresso-800 text-cream-50'
                              : 'bg-cream-200 text-espresso-700'
                          } disabled:opacity-60`}
                        >
                          <Shield className="h-3 w-3" />
                          {u.role}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => toggleActive(u)}
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          } disabled:opacity-60`}
                        >
                          {u.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleDelete(u)}
                          className="rounded-xl border border-cream-300 bg-white p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                          aria-label="Delete user"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
