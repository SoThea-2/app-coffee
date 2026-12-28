import { useEffect, useState } from 'react';
import { Save, Upload, QrCode, Loader2, Trash2 } from 'lucide-react';
import api, { resolveImageUrl } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminSettingsPage() {
  const { refreshSettings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState(null);
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('');
  const [removeQr, setRemoveQr] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then(({ data }) => {
        setForm(data.settings);
        setQrPreview(data.settings?.qrImage ? resolveImageUrl(data.settings.qrImage) : '');
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleQrFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrFile(file);
    setRemoveQr(false);
    setQrPreview(URL.createObjectURL(file));
  };

  const handleRemoveQr = () => {
    setQrFile(null);
    setQrPreview('');
    setRemoveQr(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      [
        'storeName',
        'tagline',
        'phone',
        'email',
        'address',
        'openingHours',
        'deliveryFee',
        'freeDeliveryThreshold',
        'estimatedPickupMinutes',
        'enableCashPayment',
        'enableQrPayment',
        'qrMerchantName',
        'qrPaymentInstructions',
      ].forEach((field) => {
        if (form[field] !== undefined && form[field] !== null) {
          data.append(field, String(form[field]));
        }
      });

      if (qrFile) {
        data.append('qrImage', qrFile);
      } else if (removeQr) {
        data.append('removeQrImage', 'true');
      }

      const res = await api.put('/settings', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(res.data.settings);
      setQrFile(null);
      setRemoveQr(false);
      setQrPreview(res.data.settings?.qrImage ? resolveImageUrl(res.data.settings.qrImage) : '');
      await refreshSettings();
      showToast('Store settings saved and live!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <LoadingSpinner label="Loading store settings..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">Store Settings</h2>
          <p className="text-sm text-espresso-400">
            Configure real cafe details, delivery fees, and your bank / KHQR payment code.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cafe Info */}
        <section className="surface-card space-y-4 p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-espresso-800">Store Profile</h3>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">Store Name</label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+855 12 345 678"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="hello@yourcafe.com"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              Pickup Address
            </label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">
                Opening Hours
              </label>
              <input
                type="text"
                value={form.openingHours}
                onChange={(e) => setForm((p) => ({ ...p, openingHours: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">
                Pickup Ready (mins)
              </label>
              <input
                type="number"
                min="1"
                value={form.estimatedPickupMinutes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, estimatedPickupMinutes: e.target.value }))
                }
                className="input-field"
              />
            </div>
          </div>
        </section>

        {/* Delivery & Payment */}
        <section className="surface-card space-y-4 p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-espresso-800">
            Delivery &amp; Payment
          </h3>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">
                Delivery Fee ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.deliveryFee}
                onChange={(e) => setForm((p) => ({ ...p, deliveryFee: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso-600">
                Free Delivery Above ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.freeDeliveryThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, freeDeliveryThreshold: e.target.value }))
                }
                className="input-field"
              />
              <span className="mt-1 block text-[10px] text-espresso-400">
                Set 0 to always charge delivery fee
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 rounded-2xl bg-cream-100 p-4 text-xs font-bold text-espresso-700">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.enableCashPayment)}
                onChange={(e) => setForm((p) => ({ ...p, enableCashPayment: e.target.checked }))}
                className="h-4 w-4 rounded accent-espresso-800"
              />
              Accept Cash
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.enableQrPayment)}
                onChange={(e) => setForm((p) => ({ ...p, enableQrPayment: e.target.checked }))}
                className="h-4 w-4 rounded accent-espresso-800"
              />
              Accept QR Transfer
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              Merchant Name (Shown on QR)
            </label>
            <input
              type="text"
              value={form.qrMerchantName}
              onChange={(e) => setForm((p) => ({ ...p, qrMerchantName: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-espresso-600">
              QR Payment Instructions
            </label>
            <textarea
              rows={2}
              value={form.qrPaymentInstructions}
              onChange={(e) => setForm((p) => ({ ...p, qrPaymentInstructions: e.target.value }))}
              className="input-field"
            />
          </div>

          {/* Real Merchant QR Upload */}
          <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-caramel/50 bg-cream-100 p-4 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-sm">
              {qrPreview ? (
                <img src={qrPreview} alt="Merchant QR" className="h-full w-full object-contain p-1" />
              ) : (
                <QrCode className="h-10 w-10 text-espresso-300" />
              )}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-espresso-800">Upload Your Real Payment QR</p>
              <p className="text-[11px] text-espresso-500">
                Upload your ABA / KHQR / PromptPay / bank QR image (PNG or JPG). Customers will
                scan this exact image during checkout.
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  Upload QR Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleQrFile}
                    className="hidden"
                  />
                </label>
                {qrPreview && (
                  <button
                    type="button"
                    onClick={handleRemoveQr}
                    className="inline-flex items-center gap-1 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
