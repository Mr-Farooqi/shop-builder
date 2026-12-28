import { Link } from 'react-router-dom';
import {
  Store,
  ArrowRight,
  Sparkles,
  QrCode,
  Layers,
  Package,
  ExternalLink,
  CheckCircle2,
  Zap,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

function TemplateVisual({ template }) {
  if (template.id === 'bharat-basket') {
    return (
      <div
        className="h-44 border-b border-[#06371B]/10 p-3.5 flex flex-col justify-between overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #E3F9E7 0%, #EFFCF2 58%, #F8FAF7 100%)' }}
      >
        <div className="flex items-center justify-between">
          <span className="font-black italic text-sm tracking-tight leading-none">
            <span className="text-[#0B4619]">Bharat</span>
            <span className="text-[#F97316]">Basket</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#D9F99D] text-[#06371B] text-[9px] font-black">
            ⚡ 10–30 min
          </span>
        </div>
        <div
          className="rounded-xl p-2.5 flex items-center justify-between gap-2 text-white shadow-sm"
          style={{ background: 'linear-gradient(125deg, #063B1A, #18863C)' }}
        >
          <div>
            <p className="text-[8px] uppercase tracking-wider text-[#D9F99D] font-black">
              Daily Essentials
            </p>
            <p className="font-black text-xs leading-tight mt-0.5">Fresh Groceries Fast</p>
          </div>
          <div className="w-12 h-12 rounded-lg bg-white p-1 shrink-0 overflow-hidden">
            <img
              src={template.previewImage}
              alt={template.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        <div className="flex items-center justify-between bg-gradient-to-r from-[#06371B] to-[#0E5E2F] rounded-full px-3 py-1 text-[9px] font-extrabold text-white">
          <span>View cart</span>
          <span className="text-[#D9F99D]">2 items →</span>
        </div>
      </div>
    );
  }
  if (template.id === 'luxe-boutique') {
    return (
      <div className="h-44 bg-[#faf7f2] border-b border-stone-200 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-stone-500">
          <span>Atelier</span>
          <span className="font-serif text-xs text-stone-900 normal-case tracking-normal font-semibold">
            Boutique
          </span>
          <span>Bag (0)</span>
        </div>
        <div className="grid grid-cols-12 gap-2.5 items-end flex-1 mt-2">
          <div className="col-span-6 space-y-1.5">
            <div className="h-2.5 w-12 bg-amber-800/30 rounded" />
            <div className="font-serif text-lg leading-tight text-stone-900">
              Curated Style
            </div>
            <div className="h-5 w-20 bg-stone-900 rounded-sm" />
          </div>
          <div className="col-span-6 h-full rounded-sm overflow-hidden bg-stone-200">
            <img
              src={template.previewImage}
              alt={template.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    );
  }
  if (template.id === 'cyber-tech') {
    return (
      <div className="h-44 bg-[#070b14] border-b border-slate-800 p-4 flex flex-col justify-between overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-cyan-500/25 blur-2xl" />
        <div className="flex items-center justify-between relative">
          <div className="flex items-center gap-1.5 text-cyan-300 text-xs font-bold">
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>VoltGrid</span>
          </div>
          <div className="w-12 h-5 rounded bg-cyan-400" />
        </div>
        <div className="grid grid-cols-12 gap-3 items-center relative flex-1 mt-2">
          <div className="col-span-6 space-y-1.5">
            <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-semibold">
              Tech Drop
            </span>
            <p className="font-display font-bold text-white text-base leading-tight">
              Pro Audio & Gear
            </p>
            <div className="h-1.5 w-20 bg-slate-700 rounded-full" />
          </div>
          <div className="col-span-6 h-24 rounded-lg overflow-hidden border border-slate-700">
            <img
              src={template.previewImage}
              alt={template.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="h-44 bg-[#f3f9f6] border-b border-emerald-100 p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>FreshCart</span>
        </div>
        <div className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold">
          Cart 2
        </div>
      </div>
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-3 flex items-center justify-between gap-2 text-white">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-emerald-100 font-semibold">
            Daily Essentials
          </p>
          <p className="font-bold text-sm leading-tight mt-0.5">Order Direct Online</p>
        </div>
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0 border-2 border-white/40">
          <img
            src={template.previewImage}
            alt={template.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="flex gap-1.5">
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-semibold">
          All
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 text-[9px]">
          Produce
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 text-[9px]">
          Dairy
        </span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    apiRequest('/api/public/templates')
      .then((d) => setTemplates(d.templates || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-xl">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Store className="w-5 h-5" />
            </div>
            <span>
              Shop<span className="text-emerald-600">Launch</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 hover:text-emerald-700 px-3 py-2 transition"
            >
              Seller Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
            >
              Launch Your Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/70">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.08),transparent_40%)]" />
        <div className="relative max-w-6xl mx-auto px-5 py-16 sm:py-24 text-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Apni shop ko online laao — bina coding ke
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 max-w-3xl mx-auto leading-[1.08]">
            Register your shop. Pick a design.{' '}
            <span className="text-emerald-600">Share your Link & QR.</span>
          </h1>
          <p className="mt-5 text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Shop owners create a seller account, preview {templates.length || 4} ready-made storefront webapps
            (including the <strong>BharatBasket</strong> customer app design), enable their favorite
            with one click, and manage categories & products from one clean dashboard.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-7 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 transition"
            >
              Create Seller Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop/sharma-supermart"
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold px-6 py-3.5 rounded-2xl transition"
            >
              <ExternalLink className="w-4 h-4" />
              View Live Demo Shop
            </Link>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Demo seller login: <span className="font-mono font-semibold">demo@shoplaunch.in</span> /{' '}
            <span className="font-mono font-semibold">demo1234</span>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-700 font-bold">
            How It Works
          </p>
          <h2 className="font-display text-3xl font-bold mt-2">
            From zero to live shop in 4 steps
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              icon: Store,
              title: 'Register Shop',
              desc: 'Create your seller account with your shop name and get a custom link.',
            },
            {
              step: '02',
              icon: Layers,
              title: 'Choose Demo App',
              desc: 'Preview 3 complete storefront designs and enable the one that fits your brand.',
            },
            {
              step: '03',
              icon: QrCode,
              title: 'Share Link & QR',
              desc: 'Copy your live website link or download a printable QR standee for your counter.',
            },
            {
              step: '04',
              icon: Package,
              title: 'Manage Products',
              desc: 'Add categories, products, prices, photos, and stock anytime from your account.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:border-emerald-300 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-display text-2xl font-bold text-slate-200">{item.step}</span>
              </div>
              <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Template Demos Showcase */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-6xl mx-auto px-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700 font-bold">
                Storefront Demos
              </p>
              <h2 className="font-display text-3xl font-bold mt-2">
                Pick from {templates.length || 4} ready-to-launch webapps
              </h2>
            </div>
            <Link
              to="/register"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              Sign up to enable <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-3xl border border-slate-200 overflow-hidden bg-white hover:shadow-xl hover:-translate-y-0.5 transition flex flex-col"
              >
                <TemplateVisual template={tpl} />
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-slate-900">{tpl.name}</h3>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-emerald-700 mt-1">{tpl.category}</p>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{tpl.tagline}</p>

                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600 flex-1">
                    {tpl.features?.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex items-center gap-2.5">
                    <Link
                      to={`/demo/${tpl.id}`}
                      target="_blank"
                      className="flex-1 text-center py-2.5 rounded-xl border border-slate-300 hover:border-slate-900 text-sm font-semibold text-slate-800 transition inline-flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 text-center py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-sm font-semibold text-white transition"
                    >
                      Use This
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-5 py-10 text-center text-sm text-slate-500">
        <p className="font-medium text-slate-700">ShopLaunch — Fresh Multi-Seller Shop Builder</p>
        <p className="text-xs mt-1">Register, enable a storefront template, and share your link & QR.</p>
      </footer>
    </div>
  );
}
