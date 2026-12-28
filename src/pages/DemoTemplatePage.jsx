import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye, ArrowRight } from 'lucide-react';
import { apiRequest } from '../lib/api';
import TemplateRenderer from '../templates/TemplateRenderer';

export default function DemoTemplatePage() {
  const { templateId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/public/templates/${encodeURIComponent(templateId)}/demo`)
      .then((res) => setData(res))
      .catch((err) => setError(err.message));
  }, [templateId]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="font-bold text-lg">{error}</p>
          <Link to="/" className="text-emerald-600 text-sm font-semibold mt-3 inline-block">
            ← Go back
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-9 h-9 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Floating Demo Banner */}
      <div className="bg-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sticky top-0 z-50 border-b border-slate-700">
        <div className="flex items-center gap-2 font-medium">
          <Eye className="w-4 h-4 text-emerald-400" />
          <span>
            Live Demo Preview: <strong>{data.template.name}</strong> ({data.template.category})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard/templates"
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold inline-flex items-center gap-1 transition"
          >
            Enable for My Shop <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <TemplateRenderer
        templateId={data.template.id}
        shop={data.shop}
        categories={data.categories}
        products={data.products}
        isPreview
      />
    </div>
  );
}
