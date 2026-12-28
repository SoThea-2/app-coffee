import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Tag, Loader2 } from 'lucide-react';
import api, { formatCurrency, formatDate } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const INITIAL_FORM = {
  code: '',
  description: '',
  type: 'percentage',
  value: '10',
  minOrderAmount: '0',
  maxDiscountAmount: '',
  usageLimit: '',
  endDate: '',
  isActive: true,
};

export default function AdminDiscountsPage() {
  const { showToast } = useToast();
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/discounts');
      setDiscounts(data.discounts || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscounts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      code: d.code,
      description: d.description,
      type: d.type,
      value: String(d.value),
      minOrderAmount: String(d.minOrderAmount || 0),
      maxDiscountAmount: d.maxDiscountAmount ?? '',
      usageLimit: d.usageLimit ?? '',
      endDate: d.endDate ? new Date(d.endDate).toISOString().slice(0, 10) : '',
      isActive: Boolean(d.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase().trim(),
      };
      if (editing) {
        await api.put(`/discounts/${editing._id}`, payload);
        showToast('Discount updated');
      } else {
        await api.post('/discounts', payload);
        showToast('Discount created');
      }
      setModalOpen(false);
      loadDiscounts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete promo code "${d.code}"?`)) return;
    try {
      await api.delete(`/discounts/${d._id}`);
      showToast('Discount deleted');
      loadDiscounts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">Manage Discounts</h2>
          <p className="text-sm text-espresso-400">
            Configure promo codes, minimum spend, usage limits, and expiry dates.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Promo Code
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading promo codes..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {discounts.map((d) => (
            <div key={d._id} className="surface-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-espresso-800 px-3 py-1.5 text-xs font-extrabold tracking-wider text-cream-50">
                  <Tag className="h-3.5 w-3.5 text-caramel-light" />
                  {d.code}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    d.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-cream-200 text-espresso-500'
                  }`}
                >
                  {d.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mt-3 font-display text-2xl font-bold text-caramel-dark">
                {d.type === 'percentage' ? `${d.value}% OFF` : `${formatCurrency(d.value)} OFF`}
              </div>
              <p className="mt-1 text-xs text-espresso-500">{d.description}</p>

              <div className="mt-3 space-y-1 rounded-2xl bg-cream-100 p-3 text-[11px] text-espresso-600">
                <div className="flex justify-between">
                  <span>Min Order:</span>
                  <strong>{formatCurrency(d.minOrderAmount)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Used:</span>
                  <strong>
                    {d.usedCount} / {d.usageLimit || '∞'}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Expires:</span>
                  <strong>{d.endDate ? formatDate(d.endDate, false) : 'Never'}</strong>
                </div>
              </div>

              <div className="mt-auto flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(d)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(d)}
                  className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-float">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-espresso-800">
                {editing ? 'Edit Promo Code' : 'Create Promo Code'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-espresso-400 hover:bg-cream-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">Code *</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="BREW15"
                  className="input-field uppercase"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">
                  Description *
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="input-field"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed ($)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.value}
                    onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Min Order ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm((p) => ({ ...p, minOrderAmount: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Max Discount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="No cap"
                    value={form.maxDiscountAmount}
                    onChange={(e) => setForm((p) => ({ ...p, maxDiscountAmount: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={form.usageLimit}
                    onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-espresso-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded accent-espresso-800"
                />
                Active promo code
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
