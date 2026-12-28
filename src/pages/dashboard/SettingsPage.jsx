import { useEffect, useState } from 'react';
import { Save, Loader2, Globe, CheckCircle2, XCircle, Upload, Trash2, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, slugifyClient, uploadImageFile } from '../../lib/api';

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
    logo: '',
    isPublished: false,
  });
  const [slugStatus, setSlugStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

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
        logo: shop.logo || '',
        isPublished: Boolean(shop.isPublished),
      });
    }
  }, [shop]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, logo: url }));
      toast('Logo uploaded! Click "Save Settings" to apply everywhere.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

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
        {/* Shop Logo / Installed App Icon */}
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
          <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-3">
            Shop Logo & App Icon
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-white border border-emerald-200 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
              {form.logo ? (
                <img
                  src={form.logo}
                  alt={form.name || 'Shop Logo'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-8 h-8 text-emerald-600/60" />
              )}
            </div>

            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition shadow-sm">
                  {uploadingLogo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo Icon'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {form.logo && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, logo: '' }))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <input
                type="text"
                value={form.logo}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                placeholder="Or paste logo image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none text-xs"
              />
              <p className="text-[11px] text-emerald-800/80">
                Appears in your <strong>website header</strong>, browser tab, and as the{' '}
                <strong>installed app icon</strong> when customers tap Add to Home Screen (square
                PNG/JPG works best).
              </p>
            </div>
          </div>
        </div>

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
