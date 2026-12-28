import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Rocket,
  X,
  Monitor,
  Smartphone,
  Sparkles,
  Loader2,
  Zap,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api';
import TemplateRenderer from '../../templates/TemplateRenderer';

function DemoThumb({ template }) {
  if (template.id === 'bharat-basket') {
    return (
      <div
        className="h-48 border-b border-[#06371B]/10 p-3.5 flex flex-col justify-between overflow-hidden"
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
            <p className="text-[8.5px] uppercase tracking-wider text-[#D9F99D] font-black">
              Daily Essentials
            </p>
            <p className="font-black text-xs leading-tight mt-0.5">Fresh Groceries Fast</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-white text-[#06371B] text-[8.5px] font-black">
              Shop Now →
            </span>
          </div>
          <div className="w-14 h-14 rounded-lg bg-white p-1 shrink-0 overflow-hidden shadow">
            <img
              src={template.previewImage}
              alt={template.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {['🥦', '🥛', '🍪', '⊞'].map((em, idx) => (
            <div
              key={idx}
              className={`rounded-lg py-1 text-center text-xs border ${
                idx === 3
                  ? 'bg-[#E9F9EC] border-[#16A34A]/30 text-[#16A34A] font-black'
                  : 'bg-white border-[#06371B]/10'
              }`}
            >
              {em}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (template.id === 'luxe-boutique') {
    return (
      <div className="h-48 bg-[#faf7f2] border-b border-stone-200 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-stone-500">
          <span>Collection</span>
          <span className="font-serif text-stone-900 normal-case tracking-normal font-bold text-xs">
            Atelier
          </span>
          <span>Bag</span>
        </div>
        <div className="grid grid-cols-12 gap-3 items-end flex-1 mt-2">
          <div className="col-span-6 space-y-2 pb-1">
            <span className="text-[9px] uppercase tracking-widest text-amber-800 font-semibold">
              Editorial
            </span>
            <p className="font-serif text-xl leading-tight text-stone-900">Timeless Craft</p>
            <div className="h-6 w-24 bg-stone-900" />
          </div>
          <div className="col-span-6 h-32 bg-stone-200 overflow-hidden">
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
      <div className="h-48 bg-[#070b14] border-b border-slate-800 p-4 flex flex-col justify-between overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-cyan-500/25 blur-2xl" />
        <div className="flex justify-between items-center relative">
          <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold text-xs">
            <Zap className="w-3.5 h-3.5 fill-current" />
            VoltGrid
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-400 text-slate-950 text-[9px] font-bold">
            Cart
          </span>
        </div>
        <div className="grid grid-cols-12 gap-3 items-center flex-1 relative mt-2">
          <div className="col-span-6 space-y-1.5">
            <p className="text-[9px] uppercase tracking-widest text-cyan-400 font-semibold">
              Dark Theme
            </p>
            <p className="font-display font-bold text-white text-lg leading-tight">
              Audio & Smart Gear
            </p>
            <div className="h-1.5 w-16 bg-cyan-400/50 rounded-full" />
          </div>
          <div className="col-span-6 h-28 rounded-xl overflow-hidden border border-slate-700">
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
    <div className="h-48 bg-[#f3f9f6] border-b border-emerald-100 p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex justify-between items-center">
        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
          <ShoppingBag className="w-3.5 h-3.5" />
          FreshCart
        </span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold">
          Cart 2
        </span>
      </div>
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-3 flex items-center justify-between gap-2 text-white">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-emerald-100 font-semibold">
            Fast Retail
          </p>
          <p className="font-bold text-sm leading-tight mt-0.5">Daily Storefront</p>
        </div>
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border-2 border-white/40 shrink-0">
          <img
            src={template.previewImage}
            alt={template.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="flex gap-1.5">
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-semibold">
          All Items
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[9px]">
          Fresh
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[9px]">
          Snacks
        </span>
      </div>
    </div>
  );
}

export default function TemplatesPage() {
  const { shop, updateLocalShop } = useAuth();
  const { toast } = useToast();

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enablingId, setEnablingId] = useState(null);

  // Preview Modal state
  const [previewTpl, setPreviewTpl] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [previewSource, setPreviewSource] = useState('demo'); // 'demo' | 'mine'
  const [previewData, setPreviewData] = useState(null);
  const [myData, setMyData] = useState({ categories: [], products: [] });
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest('/api/public/templates'),
      apiRequest('/api/categories'),
      apiRequest('/api/products'),
    ])
      .then(([tRes, cRes, pRes]) => {
        setTemplates(tRes.templates || []);
        setMyData({ categories: cRes.categories || [], products: pRes.products || [] });
      })
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const openPreview = async (tpl) => {
    setPreviewTpl(tpl);
    setPreviewMode('desktop');
    setPreviewSource(myData.products.length > 0 ? 'mine' : 'demo');
    setPreviewLoading(true);
    try {
      const demo = await apiRequest(`/api/public/templates/${tpl.id}/demo`);
      setPreviewData(demo);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleEnable = async (templateId) => {
    setEnablingId(templateId);
    try {
      const res = await apiRequest('/api/shop/enable-template', {
        method: 'POST',
        body: { templateId },
      });
      updateLocalShop(res.shop, res.stats);
      toast('Website template enabled! Your live link & QR are active.');
      setPreviewTpl(null);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setEnablingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Choose Your Website Demo
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Preview all {templates.length} webapp designs below. Click <strong>Enable & Launch</strong> on the one you
          like — your shop link & QR code will immediately show that design.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {templates.map((tpl) => {
          const isActive = shop?.activeTemplate === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`bg-white rounded-3xl border overflow-hidden flex flex-col transition ${
                isActive
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="relative">
                <DemoThumb template={tpl} />
                {isActive && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
              </div>

              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-slate-900">{tpl.name}</h2>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {tpl.badge}
                  </span>
                </div>
                <p className="text-xs font-semibold text-emerald-700 mt-1">{tpl.category}</p>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{tpl.tagline}</p>

                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 flex-1">
                  {tpl.features?.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    onClick={() => openPreview(tpl)}
                    className="w-full py-2.5 rounded-xl border border-slate-300 hover:border-slate-900 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
                  >
                    <Eye className="w-4 h-4" />
                    Live Preview
                  </button>
                  <button
                    disabled={isActive || enablingId === tpl.id}
                    onClick={() => handleEnable(tpl.id)}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    }`}
                  >
                    {enablingId === tpl.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isActive ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Enabled on Your Shop
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4" />
                        Enable & Launch
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fullscreen Interactive Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col">
          {/* Preview toolbar */}
          <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPreviewTpl(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
              <div>
                <p className="font-bold text-sm">{previewTpl.name} — Live Demo</p>
                <p className="text-[11px] text-slate-400">Interactive storefront preview</p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Data Source Switch */}
              <div className="flex bg-slate-800 rounded-lg p-0.5 text-xs font-semibold">
                <button
                  onClick={() => setPreviewSource('demo')}
                  className={`px-3 py-1.5 rounded-md transition ${
                    previewSource === 'demo' ? 'bg-slate-600 text-white' : 'text-slate-400'
                  }`}
                >
                  Sample Data
                </button>
                <button
                  onClick={() => setPreviewSource('mine')}
                  className={`px-3 py-1.5 rounded-md transition ${
                    previewSource === 'mine' ? 'bg-slate-600 text-white' : 'text-slate-400'
                  }`}
                >
                  My Shop ({myData.products.length})
                </button>
              </div>

              {/* Viewport Switch */}
              <div className="hidden sm:flex bg-slate-800 rounded-lg p-0.5">
                <button
                  onClick={() => setPreviewMode('desktop')}
                  className={`p-1.5 rounded-md transition ${
                    previewMode === 'desktop' ? 'bg-slate-600 text-white' : 'text-slate-400'
                  }`}
                  title="Desktop View"
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPreviewMode('mobile')}
                  className={`p-1.5 rounded-md transition ${
                    previewMode === 'mobile' ? 'bg-slate-600 text-white' : 'text-slate-400'
                  }`}
                  title="Mobile View"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={enablingId === previewTpl.id || shop?.activeTemplate === previewTpl.id}
                onClick={() => handleEnable(previewTpl.id)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                {shop?.activeTemplate === previewTpl.id ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Currently Active
                  </>
                ) : (
                  <>
                    <Rocket className="w-3.5 h-3.5" />
                    Enable This Design
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Preview Canvas */}
          <div className="flex-1 overflow-auto bg-slate-950 p-0 sm:p-5 flex justify-center">
            {previewLoading ? (
              <div className="self-center flex flex-col items-center gap-2 text-slate-300">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
                <p className="text-xs">Loading live preview...</p>
              </div>
            ) : (
              <div
                className={`bg-white overflow-y-auto shadow-2xl transition-all duration-300 ${
                  previewMode === 'mobile'
                    ? 'w-[390px] max-w-full rounded-[2rem] border-[8px] border-slate-800 h-[760px]'
                    : 'w-full max-w-6xl rounded-xl h-full'
                }`}
              >
                <TemplateRenderer
                  templateId={previewTpl.id}
                  shop={previewSource === 'mine' ? shop : previewData?.shop || shop}
                  categories={
                    previewSource === 'mine'
                      ? myData.categories.filter((c) => c.active !== false)
                      : previewData?.categories || []
                  }
                  products={previewSource === 'mine' ? myData.products : previewData?.products || []}
                  isPreview
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
