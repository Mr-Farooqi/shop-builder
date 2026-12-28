import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Store, Clock, AlertCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import TemplateRenderer from '../templates/TemplateRenderer';
import InstallAppButton from '../components/InstallAppButton';

export default function LiveShopPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, error: null, data: null });
    apiRequest(`/api/public/shops/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (active) {
          setState({ loading: false, error: null, data });
          if (data?.shop?.name) document.title = `${data.shop.name} — Online Shop`;
        }
      })
      .catch((err) => {
        if (active) setState({ loading: false, error: err.message, data: null });
      });
    return () => {
      active = false;
      document.title = 'ShopLaunch — Launch Your Shop Website in Minutes';
    };
  }, [slug]);

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-slate-600">Opening storefront...</p>
        </div>
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900">Shop Not Found</h1>
          <p className="text-sm text-slate-500 mt-2">
            We couldn’t find a store at <span className="font-mono">/shop/{slug}</span>.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-emerald-600 transition"
          >
            Back to ShopLaunch
          </Link>
        </div>
      </div>
    );
  }

  if (state.data.status === 'draft') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {state.data.shop.name}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            This storefront is currently being set up by the owner. Please check back shortly!
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
          >
            <Store className="w-4 h-4" />
            Shop Owner Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <TemplateRenderer
        templateId={state.data.shop.activeTemplate}
        shop={state.data.shop}
        categories={state.data.categories}
        products={state.data.products}
      />
      <InstallAppButton shop={state.data.shop} />
    </>
  );
}
