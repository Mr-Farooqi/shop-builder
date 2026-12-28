import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Tags, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';

const EMOJI_PRESETS = ['🥦', '🥛', '🌾', '🧃', '👗', '👜', '💍', '✨', '🎧', '⌚', '⌨️', '⚡', '🎁', '🧴', '🍔', '🏷️'];

const EMPTY_FORM = {
  name: '',
  emoji: '🏷️',
  description: '',
  sortOrder: 1,
  active: true,
};

export default function CategoriesPage() {
  const { shop, refreshMe } = useAuth();
  const { toast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiRequest('/api/categories');
      setCategories(res.categories || []);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      emoji: cat.emoji || '🏷️',
      description: cat.description || '',
      sortOrder: cat.sortOrder || 1,
      active: cat.active !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/api/categories/${editing.id}`, {
          method: 'PUT',
          body: form,
        });
        toast('Category updated!');
      } else {
        await apiRequest('/api/categories', {
          method: 'POST',
          body: form,
        });
        toast('Category created!');
      }
      setModalOpen(false);
      await loadCategories();
      await refreshMe();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? Products in it will remain uncategorized.`)) {
      return;
    }
    try {
      await apiRequest(`/api/categories/${cat.id}`, { method: 'DELETE' });
      toast('Category deleted.');
      await loadCategories();
      await refreshMe();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const toggleActive = async (cat) => {
    try {
      await apiRequest(`/api/categories/${cat.id}`, {
        method: 'PUT',
        body: { active: cat.active === false },
      });
      await loadCategories();
      toast(cat.active === false ? 'Category shown on store.' : 'Category hidden from store.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      const res = await apiRequest('/api/shop/load-sample-data', {
        method: 'POST',
        body: { templateId: shop?.activeTemplate || 'modern-mart' },
      });
      toast(`Loaded ${res.addedCategories} categories & ${res.addedProducts} sample products!`);
      await loadCategories();
      await refreshMe();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Categories</h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize your shop items so customers can filter easily.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center">
          <Tags className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-lg text-slate-800">No categories yet</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Create your first category or load sample categories matching your template to test fast.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              onClick={openCreate}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Category
            </button>
            <button
              onClick={handleLoadSamples}
              disabled={loadingSamples}
              className="px-5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-sm font-bold inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {loadingSamples ? 'Loading...' : 'Load Sample Data'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-300 hover:shadow-sm transition flex flex-col"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                    {cat.emoji || '🏷️'}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 truncate">{cat.name}</h3>
                    <p className="text-xs text-slate-500">
                      {cat.productCount || 0} {cat.productCount === 1 ? 'product' : 'products'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleActive(cat)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 transition ${
                    cat.active !== false
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {cat.active !== false ? 'Visible' : 'Hidden'}
                </button>
              </div>

              {cat.description && (
                <p className="text-xs text-slate-500 mt-3 line-clamp-2">{cat.description}</p>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openEdit(cat)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 transition"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-xl">
                {editing ? 'Edit Category' : 'New Category'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Fresh Fruits, Men's Wear, Audio"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Icon / Emoji
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      type="button"
                      key={em}
                      onClick={() => setForm({ ...form, emoji: em })}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border transition ${
                        form.emoji === em
                          ? 'border-emerald-500 bg-emerald-50 scale-105'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={form.emoji}
                  onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                  className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional tagline for this category"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Visible on live website
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  title="Display Order"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
