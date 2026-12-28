import { useEffect, useState } from 'react';
import { Save, Loader2, Globe, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, slugifyClient } from '../../lib/api';

export default function SettingsPage() {
  const { shop, updateLocalShop } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: '',
    slug: '',
    tagline: '',
    description: '',
    phone: '',
    address: '',
    city: '',
    currency: '₹',
    isPublished: false,
  });
  const [slugStatus, setSlugStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (shop) {
      setForm({
        name: shop.name || '',
        slug: shop.slug || '',
        tagline: shop.tagline || '',
        description: shop.description || '',
        phone: shop.phone || '',
        address: shop.address || '',
        city: shop.city || '',
        currency: shop.currency || '₹',
        isPublished: Boolean(shop.isPublished),
      });
    }
  }, [shop]);

  useEffect(() => {
    const clean = slugifyClient(form.slug);
    if (!shop || !clean || clean === shop.slug) {
      setSlugStatus(null);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(
        `/api/public/check-slug?slug=${encodeURIComponent(clean)}&excludeShopId=${shop.id}`
      )
        .then((res) => setSlugStatus(res))
        .catch(() => setSlugStatus(null));
    }, 300);
    return () => clearTimeout(timer);
  }, [form.slug, shop]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/api/shop', {
        method: 'PUT',
        body: form,
      });
      updateLocalShop(res.shop, res.stats);
      toast('Shop settings saved!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Shop Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Update your store name, link address, WhatsApp number, and visibility.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Shop Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm bg-white"
            >
              <option value="₹">₹ (INR)</option>
              <option value="$">$ (USD)</option>
              <option value="€">€ (EUR)</option>
              <option value="£">£ (GBP)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Custom Shop Link Slug
          </label>
          <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
            <span className="px-3 py-2.5 text-xs text-slate-500 flex items-center gap-1 border-r border-slate-200">
              <Globe className="w-3.5 h-3.5" />
              /shop/
            </span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugifyClient(e.target.value) })}
              className="flex-1 px-3 py-2.5 bg-white text-sm font-mono focus:outline-none"
            />
          </div>
          {slugStatus && (
            <p
              className={`mt-1.5 text-xs flex items-center gap-1 font-medium ${
                slugStatus.available ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {slugStatus.available ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  /shop/{slugStatus.slug} is available!
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" />
                  {slugStatus.reason}
                </>
              )}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Shown in your website hero banner"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            About Your Shop
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Tell customers about your shop, timings, or delivery options..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm resize-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              WhatsApp / Contact Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="9876543210"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Mumbai"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Shop Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Shop No, Market Road, Area"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-sm"
          />
        </div>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div>
            <p className="font-bold text-sm text-slate-900">Publish Storefront</p>
            <p className="text-xs text-slate-500">
              {shop?.activeTemplate
                ? 'Toggle off to temporarily show a "Coming Soon" page to customers.'
                : 'Enable a design under Website Demos before publishing.'}
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              disabled={!shop?.activeTemplate}
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-disabled:opacity-50" />
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
