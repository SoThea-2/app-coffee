import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Search, Loader2 } from 'lucide-react';
import api, { formatCurrency, resolveImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const INITIAL_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  prepTime: '4-5 min',
  calories: '180',
  tags: '',
  supportsSugar: true,
  supportsIce: true,
  isPopular: false,
  isRecommended: false,
  isAvailable: true,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories?all=true'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...INITIAL_FORM,
      category: categories[0]?._id || '',
    });
    setImageFile(null);
    setPreviewUrl('');
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category?._id || product.category || '',
      image: product.image || '',
      prepTime: product.prepTime || '4-5 min',
      calories: String(product.calories ?? 180),
      tags: (product.tags || []).join(', '),
      supportsSugar: product.supportsSugar !== false,
      supportsIce: product.supportsIce !== false,
      isPopular: Boolean(product.isPopular),
      isRecommended: Boolean(product.isRecommended),
      isAvailable: product.isAvailable !== false,
    });
    setImageFile(null);
    setPreviewUrl(product.image ? resolveImageUrl(product.image) : '');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.price || !form.category) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === 'image' && imageFile) return;
        formData.append(key, val);
      });
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.put(`/products/${editing._id}`, formData, config);
        showToast('Product updated');
      } else {
        await api.post('/products', formData, config);
        showToast('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      showToast('Product deleted');
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-espresso-800">Manage Products</h2>
          <p className="text-sm text-espresso-400">
            Create, edit, upload images, and toggle menu availability.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-300" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products or category..."
          className="input-field pl-11"
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-100 text-[11px] font-bold uppercase tracking-wider text-espresso-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Base Price</th>
                  <th className="px-5 py-3">Flags</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {filtered.map((product) => (
                  <tr key={product._id} className="hover:bg-cream-100/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(product.image)}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-xl bg-cream-200 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-espresso-800">{product.name}</div>
                          <div className="max-w-xs truncate text-xs text-espresso-400">
                            {product.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-espresso-600">
                      {product.category?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold text-espresso-800">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {product.isPopular && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Popular
                          </span>
                        )}
                        {product.isRecommended && (
                          <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-bold text-espresso-700">
                            Pick
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {product.isAvailable ? 'Available' : 'Sold Out'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-xl border border-cream-300 bg-white p-2 text-espresso-600 hover:border-caramel hover:text-caramel-dark"
                          aria-label="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-xl border border-cream-300 bg-white p-2 text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                          aria-label="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-float">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-espresso-800">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-espresso-400 hover:bg-cream-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Image Upload */}
              <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-cream-400 bg-cream-100 p-4 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <Upload className="h-7 w-7 text-espresso-300" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="btn-secondary cursor-pointer py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Product Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, image: e.target.value }));
                      if (!imageFile) setPreviewUrl(e.target.value);
                    }}
                    placeholder="Or paste an image URL / path (e.g. /images/caramel-latte.jpg)"
                    className="input-field py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="input-field"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">
                  Description *
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Base Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={form.prepTime}
                    onChange={(e) => setForm((p) => ({ ...p, prepTime: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-espresso-600">
                    Calories
                  </label>
                  <input
                    type="number"
                    value={form.calories}
                    onChange={(e) => setForm((p) => ({ ...p, calories: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-espresso-600">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                  placeholder="espresso, caramel, signature"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl bg-cream-100 p-4 text-xs font-semibold text-espresso-700 sm:grid-cols-3">
                {[
                  ['isAvailable', 'Available'],
                  ['isPopular', 'Popular Drink'],
                  ['isRecommended', 'Recommended'],
                  ['supportsSugar', 'Sugar Options'],
                  ['supportsIce', 'Ice Options'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.checked }))}
                      className="h-4 w-4 rounded accent-espresso-800"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Save Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
