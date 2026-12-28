import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

const THEME_COLORS = {
  'bharat-basket': '#16A34A',
  'modern-mart': '#059669',
  'luxe-boutique': '#1c1917',
  'cyber-tech': '#06b6d4',
};

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

/**
 * One-click Add to Home Screen / Install Web App button for every live shop.
 * Dynamically binds that shop's own manifest so the installed home-screen icon
 * opens directly to /shop/:slug with zero APK and zero manual instructions.
 */
export default function InstallAppButton({ shop }) {
  const [deferredPrompt, setDeferredPrompt] = useState(() => window.__shopInstallPrompt || null);
  const [installed, setInstalled] = useState(() => isStandaloneMode());
  const [dismissed, setDismissed] = useState(false);

  // Dynamically swap manifest, theme-color, favicon & apple-touch-icon to this specific shop
  useEffect(() => {
    if (!shop?.slug) return;
    const manifestLink =
      document.getElementById('app-manifest') || document.querySelector('link[rel="manifest"]');
    const prevHref = manifestLink?.getAttribute('href') || '/manifest.webmanifest';
    if (manifestLink) {
      const version = encodeURIComponent(shop.updatedAt || shop.logo?.slice?.(-12) || '1');
      manifestLink.setAttribute(
        'href',
        `/api/public/shops/${encodeURIComponent(shop.slug)}/manifest.json?v=${version}`
      );
    }

    const iconUrl = shop.logo
      ? `/api/public/shops/${encodeURIComponent(shop.slug)}/icon?v=${encodeURIComponent(
          shop.updatedAt || '1'
        )}`
      : '/icons/apple-touch-icon.png';

    let appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevAppleHref = appleIcon?.getAttribute('href') || '/icons/apple-touch-icon.png';
    if (appleIcon) appleIcon.setAttribute('href', iconUrl);

    let favicon = document.querySelector('link[rel="icon"]');
    const createdFavicon = !favicon;
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.setAttribute('rel', 'icon');
      document.head.appendChild(favicon);
    }
    const prevFaviconHref = favicon.getAttribute('href');
    favicon.setAttribute('href', shop.logo ? iconUrl : '/icons/icon-192.png');

    const themeColor = THEME_COLORS[shop.activeTemplate] || '#16A34A';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', themeColor);

    const metaTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (metaTitle) metaTitle.setAttribute('content', shop.name || 'Shop');

    return () => {
      if (manifestLink) manifestLink.setAttribute('href', prevHref);
      if (appleIcon) appleIcon.setAttribute('href', prevAppleHref);
      if (createdFavicon) favicon.remove();
      else if (prevFaviconHref) favicon.setAttribute('href', prevFaviconHref);
      if (metaTheme) metaTheme.setAttribute('content', '#16A34A');
      if (metaTitle) metaTitle.setAttribute('content', 'ShopLaunch');
    };
  }, [shop?.slug, shop?.name, shop?.activeTemplate, shop?.logo, shop?.updatedAt]);

  useEffect(() => {
    const onAvailable = () => setDeferredPrompt(window.__shopInstallPrompt || null);
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    const onBeforeInstall = (e) => {
      e.preventDefault();
      window.__shopInstallPrompt = e;
      setDeferredPrompt(e);
    };

    window.addEventListener('shop-install-available', onAvailable);
    window.addEventListener('shop-install-done', onInstalled);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('shop-install-available', onAvailable);
      window.removeEventListener('shop-install-done', onInstalled);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Only show when native 1-click install prompt is ready (zero manual instructions)
  if (installed || dismissed || !deferredPrompt) return null;

  const handleInstall = async () => {
    const promptEvent = deferredPrompt || window.__shopInstallPrompt;
    if (!promptEvent) return;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        setInstalled(true);
      }
    } catch {
      // ignore cancelled/invalid prompt
    } finally {
      window.__shopInstallPrompt = null;
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-[132px] right-3.5 z-40 flex items-center gap-1 bg-white/95 backdrop-blur border border-[#06371B]/15 rounded-full p-1 pl-1.5 shadow-[0_8px_28px_rgba(6,55,27,0.22)] animate-slide-up">
      <button
        type="button"
        onClick={handleInstall}
        className="flex items-center gap-2 bg-[#06371B] hover:bg-[#16A34A] active:scale-95 text-white px-3.5 py-2 rounded-full text-xs font-extrabold transition cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#D9F99D] shrink-0" />
        <span>Add to Home Screen</span>
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Close install button"
        className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
