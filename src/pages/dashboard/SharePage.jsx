import { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  ExternalLink,
  Share2,
  Printer,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getShopUrl } from '../../lib/api';
import { downloadQrPng, downloadStandeePoster } from '../../lib/qr';
import QrCodePreview from '../../components/QrCodePreview';

export default function SharePage() {
  const { shop } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [downloadingPoster, setDownloadingPoster] = useState(false);

  const shopUrl = shop?.slug ? getShopUrl(shop.slug) : '';
  const isLive = Boolean(shop?.activeTemplate && shop?.isPublished);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl);
      setCopied(true);
      toast('Website link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy automatically.', 'error');
    }
  };

  const handleShareWhatsApp = () => {
    const text = `Check out *${shop?.name}* online! Browse our products and place your order here:\n${shopUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPoster = async () => {
    setDownloadingPoster(true);
    try {
      await downloadStandeePoster(shop, shopUrl);
      toast('Counter standee poster downloaded!');
    } catch {
      toast('Failed to generate poster.', 'error');
    } finally {
      setDownloadingPoster(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Share Link & QR Code
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Send your storefront link online or download your printable QR poster for your shop
          counter.
        </p>
      </div>

      {!isLive && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800 font-medium">
          Heads up: Your shop is still in Draft mode. Enable a template under{' '}
          <strong>Website Demos</strong> so customers see your live storefront when they open this
          link or scan the QR.
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Link Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <Globe className="w-3.5 h-3.5" />
              Your Permanent Store URL
            </span>
            <h2 className="font-display text-xl font-bold mt-3 text-slate-900">{shop?.name}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Share this link on WhatsApp status, Instagram bio, Google Business profile, or SMS.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              readOnly
              value={shopUrl}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-slate-800 focus:outline-none"
            />
            <button
              onClick={handleCopy}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              onClick={handleShareWhatsApp}
              className="py-3 px-4 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-emerald-900 font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4 text-[#16a34a]" />
              Share on WhatsApp
            </button>
            <a
              href={shopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Open Storefront
            </a>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Sharing Tips
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <Share2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Print the counter standee poster and place it next to your billing desk.</span>
              </li>
              <li className="flex items-start gap-2">
                <Share2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>When you update products or switch demos, the SAME link & QR stay valid.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* QR Preview Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col items-center text-center shadow-lg">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300 bg-emerald-500/20 px-3 py-1 rounded-full">
            Scan to Shop
          </span>
          <h3 className="font-display text-2xl font-bold mt-3">{shop?.name}</h3>
          <div className="my-5">
            <QrCodePreview url={shopUrl} size={210} />
          </div>
          <p className="text-xs text-slate-300 font-mono mb-5">/shop/{shop?.slug}</p>

          <div className="w-full space-y-2.5">
            <button
              onClick={() => downloadQrPng(shopUrl, `${shop?.slug || 'shop'}-qr.png`)}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              Download QR Code (PNG)
            </button>
            <button
              onClick={handleDownloadPoster}
              disabled={downloadingPoster}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <Printer className="w-4 h-4" />
              {downloadingPoster ? 'Generating Poster...' : 'Download Printable Standee'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
