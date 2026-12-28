import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Check,
  ExternalLink,
  Download,
  Layers,
  Package,
  Tags,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, getShopUrl } from '../../lib/api';
import { downloadQrPng } from '../../lib/qr';
import QrCodePreview from '../../components/QrCodePreview';

const TEMPLATE_LABELS = {
  'bharat-basket': 'BharatBasket',
  'modern-mart': 'FreshCart Mart',
  'luxe-boutique': 'Velvet Atelier',
  'cyber-tech': 'VoltGrid Gear',
};

export default function OverviewPage() {
  const { seller, shop, stats, refreshMe } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);

  const shopUrl = shop?.slug ? getShopUrl(shop.slug) : '';
  const isLive = Boolean(shop?.activeTemplate && shop?.isPublished);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl);
      setCopied(true);
      toast('Store link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Copy failed — please copy manually.', 'error');
    }
  };

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      const res = await apiRequest('/api/shop/load-sample-data', {
        method: 'POST',
        body: { templateId: shop?.activeTemplate || 'modern-mart' },
      });
      await refreshMe();
      toast(`Added ${res.addedCategories} categories & ${res.addedProducts} sample products!`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoadingSamples(false);
    }
  };

  const setupSteps = [
    {
      done: true,
      label: 'Seller account & shop created',
      to: '/dashboard/settings',
    },
    {
      done: Boolean(shop?.activeTemplate),
      label: 'Pick and enable a website demo',
      to: '/dashboard/templates',
      cta: 'Choose Demo',
    },
    {
      done: (stats?.totalCategories || 0) > 0,
      label: 'Create product categories',
      to: '/dashboard/categories',
      cta: 'Add Categories',
    },
    {
      done: (stats?.totalProducts || 0) > 0,
      label: 'Add your first products',
      to: '/dashboard/products',
      cta: 'Add Products',
    },
  ];
  const allDone = setupSteps.every((s) => s.done);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {seller?.ownerName?.split(' ')[0] || 'Seller'} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage <strong>{shop?.name}</strong> — launch your design, share your link & QR, and
            update products anytime.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/dashboard/templates"
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-sm font-semibold text-slate-800 transition"
          >
            Switch Design
          </Link>
          <a
            href={shopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm transition"
          >
            <ExternalLink className="w-4 h-4" />
            Visit Shop
          </a>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Store Status</span>
            <Globe className={`w-4 h-4 ${isLive ? 'text-emerald-600' : 'text-amber-500'}`} />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900">
            {isLive ? 'Live' : 'Draft'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {isLive ? 'Visible to customers' : 'Enable a demo to go live'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Design</span>
            <Layers className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900 truncate">
            {shop?.activeTemplate ? TEMPLATE_LABELS[shop.activeTemplate] : 'None yet'}
          </p>
          <Link
            to="/dashboard/templates"
            className="text-[11px] font-semibold text-emerald-700 hover:underline mt-0.5 inline-block"
          >
            {shop?.activeTemplate ? 'Change template →' : 'Choose now →'}
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Products</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900">
            {stats?.totalProducts ?? 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {stats?.inStockProducts ?? 0} in stock
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Categories</span>
            <Tags className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900">
            {stats?.totalCategories ?? 0}
          </p>
          <Link
            to="/dashboard/categories"
            className="text-[11px] font-semibold text-emerald-700 hover:underline mt-0.5 inline-block"
          >
            Manage →
          </Link>
        </div>
      </div>

      {/* Share Link & QR Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg grid md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            {isLive ? 'Your shop link & QR are ready to share!' : 'Preview link ready — launch a demo to publish'}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Share {shop?.name} with customers
          </h2>
          <p className="text-slate-300 text-sm max-w-xl">
            Send this website link on WhatsApp/Instagram or print the QR code so walk-in customers
            can scan and browse your live catalog directly from their phones.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="flex-1 bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-sm font-mono text-emerald-200 truncate">
              {shopUrl}
            </div>
            <button
              onClick={handleCopy}
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 transition"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => downloadQrPng(shopUrl, `${shop?.slug || 'shop'}-qr.png`)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Download QR PNG
            </button>
            <Link
              to="/dashboard/share"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              Printable Counter Poster →
            </Link>
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col items-center">
          <QrCodePreview url={shopUrl} size={172} />
          <p className="text-[11px] text-slate-400 mt-2.5 font-medium">
            Scan to open /shop/{shop?.slug}
          </p>
        </div>
      </div>

      {/* Quick Setup Checklist */}
      {!allDone && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-900">Quick Launch Checklist</h3>
              <p className="text-xs text-slate-500">
                Complete these steps to make your storefront look awesome for customers.
              </p>
            </div>
            {(stats?.totalProducts || 0) === 0 && (
              <button
                onClick={handleLoadSamples}
                disabled={loadingSamples}
                className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                {loadingSamples ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Load Sample Products to Test
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {setupSteps.map((step) => (
              <div key={step.label} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      step.done ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      step.done ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {!step.done && step.cta && (
                  <Link
                    to={step.to}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                  >
                    {step.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
