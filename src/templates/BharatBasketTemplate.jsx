import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Mic,
  MapPin,
  Store,
  ChevronRight,
  ChevronDown,
  ShoppingBasket,
  ShoppingBag,
  Apple,
  Milk,
  Cookie,
  CupSoda,
  Utensils,
  Sparkles,
  Rocket,
  ShieldCheck,
  Percent,
  IndianRupee,
  LayoutGrid,
  Clock,
  Zap,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  X,
  Home as HomeIcon,
  Tag,
  Phone,
  MessageCircle,
  CheckCircle2,
  Headphones,
} from 'lucide-react';
import { formatPrice } from '../lib/api';
import {
  buildWhatsAppOrderUrl,
  getDiscountPercent,
  SafeProductImage,
  ShopLogoBadge,
  useStoreCart,
} from './StorefrontShared';

const TRUST_FEATURES = [
  { icon: Rocket, title: 'Fast', sub: 'Delivery' },
  { icon: ShieldCheck, title: 'Best', sub: 'Quality' },
  { icon: Percent, title: 'Great', sub: 'Offers' },
  { icon: IndianRupee, title: 'Safe', sub: 'Payments' },
];

function getCategoryIcon(name = '') {
  const s = name.toLowerCase();
  if (s === 'all') return ShoppingBasket;
  if (s.includes('veg') || s.includes('fruit') || s.includes('produce')) return Apple;
  if (s.includes('dairy') || s.includes('milk') || s.includes('bread') || s.includes('bak'))
    return Milk;
  if (s.includes('snack') || s.includes('munch') || s.includes('bisc')) return Cookie;
  if (s.includes('drink') || s.includes('juice') || s.includes('cold') || s.includes('chai'))
    return CupSoda;
  if (s.includes('instant') || s.includes('pack') || s.includes('food')) return Utensils;
  if (s.includes('bath') || s.includes('body') || s.includes('care') || s.includes('beauty'))
    return Sparkles;
  return ShoppingBag;
}

function splitWordmark(name = 'BharatBasket') {
  const trimmed = String(name || 'BharatBasket').trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return { first: parts[0], rest: ` ${parts.slice(1).join(' ')}` };
  }
  const mid = Math.ceil(trimmed.length / 2);
  return { first: trimmed.slice(0, mid), rest: trimmed.slice(mid) };
}

function useDealCountdown() {
  const [secsLeft, setSecsLeft] = useState(() => {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    return Math.max(3600, Math.floor((endOfDay.getTime() - now.getTime()) / 1000));
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setSecsLeft((prev) => (prev > 1 ? prev - 1 : 86400));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const h = String(Math.floor(secsLeft / 3600)).padStart(2, '0');
  const m = String(Math.floor((secsLeft % 3600) / 60)).padStart(2, '0');
  const s = String(secsLeft % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function BBProductCard({ product, currency, cart, onQuickView, compact = false }) {
  const qty = cart.getQty(product.id);
  const discount = getDiscountPercent(product.price, product.mrp);
  const isOutOfStock = product.inStock === false;

  return (
    <div
      className={`bg-white rounded-2xl border border-[#06371B]/[0.08] overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(6,55,27,0.04)] hover:shadow-[0_10px_22px_rgba(6,55,27,0.09)] hover:border-[#16A34A]/40 transition-all duration-200 group ${
        compact ? 'p-2.5' : 'p-2.5 sm:p-3'
      }`}
    >
      {/* Top Studio Image Stage + Green Discount Pill */}
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className={`relative w-full bg-[#F9FBF9] rounded-xl overflow-hidden flex items-center justify-center ${
          compact ? 'h-24 sm:h-28' : 'h-28 sm:h-36'
        }`}
      >
        <SafeProductImage
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain p-1.5 group-hover:scale-105 transition-transform duration-300"
        />

        {discount > 0 && (
          <span className="absolute top-1.5 left-1.5 bg-[#16A34A] text-white text-[9.5px] font-black px-2 py-0.5 rounded-full shadow-sm tracking-wide">
            {discount}% OFF
          </span>
        )}
      </button>

      {/* Product Info + Unit + Price & Square Green '+' CTA */}
      <div className="pt-2 flex-1 flex flex-col justify-between gap-2">
        <div>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left font-extrabold text-[12.5px] sm:text-[13px] text-[#0B2917] leading-snug line-clamp-2 min-h-[34px] hover:text-[#16A34A] transition-colors"
          >
            {product.name}
          </button>
          {product.unit && (
            <div className="mt-0.5 text-[11px] font-semibold text-slate-500 truncate">
              ({product.unit})
            </div>
          )}
        </div>

        <div className="pt-1 flex items-center justify-between gap-1.5">
          <div className="flex items-baseline gap-1 min-w-0">
            <span className="font-black text-[#0B2917] text-[14px] sm:text-[15px] tabular-nums leading-none">
              {formatPrice(product.price, currency)}
            </span>
            {discount > 0 && (
              <span className="text-[10.5px] text-slate-400 line-through tabular-nums truncate">
                {formatPrice(product.mrp, currency)}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-400 font-extrabold text-[9px] uppercase shrink-0">
              Sold Out
            </span>
          ) : qty > 0 ? (
            <div className="flex items-center gap-0.5 bg-[#16A34A] text-white rounded-lg p-0.5 shadow-sm shrink-0">
              <button
                type="button"
                onClick={() => cart.decrement(product.id)}
                className="w-6 h-6 flex items-center justify-center hover:bg-[#15803D] rounded-md text-white cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3 stroke-[2.75]" />
              </button>
              <span className="font-black text-[11px] px-1 tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => cart.add(product)}
                className="w-6 h-6 flex items-center justify-center hover:bg-[#15803D] rounded-md text-white cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3 stroke-[2.75]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => cart.add(product)}
              aria-label={`Add ${product.name} to cart`}
              className="w-8 h-8 rounded-xl bg-[#16A34A] hover:bg-[#15803D] active:scale-95 text-white flex items-center justify-center shadow-[0_3px_10px_rgba(22,163,74,0.28)] transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BharatBasketTemplate({
  shop,
  categories = [],
  products = [],
  isPreview = false,
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [listening, setListening] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [categoriesSheetOpen, setCategoriesSheetOpen] = useState(false);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [orderDone, setOrderDone] = useState(false);

  const inputRef = useRef(null);
  const gridRef = useRef(null);
  const countdown = useDealCountdown();
  const cart = useStoreCart(isPreview ? null : `cart_bb_${shop?.slug || 'store'}`);
  const currency = shop?.currency || '₹';
  const wordmark = splitWordmark(shop?.name || 'BharatBasket');

  const scrollToGrid = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      inputRef.current?.focus();
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) setSearch(transcript);
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
      inputRef.current?.focus();
    }
  };

  const bestDealProducts = useMemo(() => {
    const discounted = products.filter((p) => getDiscountPercent(p.price, p.mrp) > 0);
    const list = discounted.length > 0 ? discounted : products;
    return [...list]
      .sort((a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp))
      .slice(0, 8);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = activeCategory === 'all' || p.categoryId === activeCategory;
      const matchDeals = !dealsOnly || getDiscountPercent(p.price, p.mrp) > 0;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.unit || '').toLowerCase().includes(q);
      return matchCat && matchDeals && matchSearch;
    });
  }, [products, activeCategory, dealsOnly, search]);

  const heroProductImage =
    products.find((p) => p.featured && p.image)?.image ||
    products.find((p) => p.image)?.image ||
    '';

  const categoryGridItems = categories.slice(0, 7);
  const previewImages = cart.items.slice(-3);
  const whatsappUrl = buildWhatsAppOrderUrl(shop, cart.items, cart.subtotal, customerName);

  const handleCheckout = () => {
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } else {
      setOrderDone(true);
      setTimeout(() => {
        setOrderDone(false);
        cart.clear();
        setCartOpen(false);
      }, 2200);
    }
  };

  const handleGoHome = () => {
    setActiveCategory('all');
    setDealsOnly(false);
    setSearch('');
    setCategoriesSheetOpen(false);
    setInfoSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="min-h-screen bg-[#F8FAF7] text-[#0B2917] pb-32"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif" }}
    >
      {/* Signature Mint Sky Header */}
      <header
        className="relative z-30"
        style={{ background: 'linear-gradient(180deg, #E3F9E7 0%, #EFFCF2 65%, #F8FAF7 100%)' }}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-4 pb-2.5 space-y-2.5">
          {/* Row 1: Split Italic Wordmark + Store Badge + Support */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGoHome}
              className="flex items-center gap-2 select-none text-left min-w-0"
            >
              <div className="w-8 h-8 rounded-xl bg-[#06371B] text-white flex items-center justify-center shadow-sm shrink-0 overflow-hidden">
                <ShopLogoBadge
                  shop={shop}
                  fallback={<ShoppingBasket className="w-4 h-4 text-[#D9F99D]" />}
                />
              </div>
              <span className="text-[19px] sm:text-[22px] font-black italic tracking-tight leading-none truncate">
                <span className="text-[#0B4619]">{wordmark.first}</span>
                <span className="text-[#F97316]">{wordmark.rest}</span>
              </span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setInfoSheetOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#06371B]/10 text-[#06371B] text-[11px] font-extrabold shadow-sm transition cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span className="hidden sm:inline truncate max-w-[130px]">{shop?.name}</span>
                <span className="sm:hidden">Info</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {shop?.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  title="Call store"
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-[#06371B]/10 text-[#06371B] flex items-center justify-center shadow-sm transition"
                >
                  <Headphones className="w-4 h-4 text-[#16A34A]" />
                </a>
              )}
            </div>
          </div>

          {/* Row 2: Location Strip */}
          <button
            type="button"
            onClick={() => setInfoSheetOpen(true)}
            className="flex items-center gap-1.5 text-left group cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#06371B] bg-[#D9F99D]/80 px-2 py-0.5 rounded-full shrink-0">
              <Zap className="w-3 h-3 fill-[#06371B]" />
              10–30 min
            </span>
            <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0 ml-0.5" />
            <span className="text-xs font-extrabold text-[#0B2917] truncate">
              {shop?.address || shop?.city || 'Direct Local Store Pickup & Delivery'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          </button>

          {/* Row 3: Rounded Pill Search Bar + Voice Mic */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#16A34A] absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search fresh items at ${shop?.name || 'store'}...`}
              className="w-full pl-10 pr-16 py-2.5 rounded-2xl bg-white border border-[#06371B]/10 shadow-[0_2px_10px_rgba(6,55,27,0.05)] focus:border-[#16A34A] focus:outline-none text-sm font-semibold text-[#0B2917] placeholder:text-slate-400"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-10 p-1 text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleVoiceSearch}
              aria-label="Voice search"
              className={`absolute right-2.5 p-1.5 rounded-xl transition cursor-pointer ${
                listening
                  ? 'bg-rose-100 text-rose-600 animate-pulse'
                  : 'text-[#16A34A] hover:bg-[#E9F9EC]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Category Tab Bar (Icon above Label + Dark Green Bottom Bar) */}
      <nav className="bg-white border-b border-slate-200/90 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 overflow-x-auto flex items-stretch gap-5 sm:gap-8 no-scrollbar">
          {[{ id: 'all', name: 'All' }, ...categories].map((cat) => {
            const isActive = activeCategory === cat.id && !dealsOnly;
            const Icon = getCategoryIcon(cat.name);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setDealsOnly(false);
                  setTimeout(scrollToGrid, 40);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap min-w-[56px] sm:min-w-[72px] ${
                  isActive
                    ? 'text-[#06371B] font-extrabold'
                    : 'text-slate-600 hover:text-[#06371B] font-semibold'
                }`}
              >
                <Icon
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    isActive
                      ? 'text-[#06371B] stroke-[2.25]'
                      : 'text-[#14532D]/75 stroke-[1.75]'
                  }`}
                />
                <span className="text-[11px] sm:text-xs tracking-tight leading-none">
                  {cat.name}
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#06371B] rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-3.5 space-y-5">
        {/* 1. Hero Emerald Banner */}
        {!search.trim() && (
          <section
            className="relative rounded-3xl overflow-hidden shadow-[0_8px_24px_rgba(6,55,27,0.16)] p-5 sm:p-8 flex items-center justify-between gap-4 min-h-[168px] sm:min-h-[210px]"
            style={{ background: 'linear-gradient(125deg, #063B1A, #18863C)' }}
          >
            <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#D9F99D]/15 blur-2xl pointer-events-none" />
            <div className="relative z-10 max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[#D9F99D] text-[10.5px] font-black uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                Daily Essentials
              </span>
              <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight tracking-tight">
                {shop?.name || 'Fresh Groceries in 10–30 Minutes'}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-emerald-100/95 max-w-md leading-relaxed line-clamp-2">
                {shop?.tagline ||
                  'Farm-fresh groceries, dairy & daily needs delivered straight from our shop.'}
              </p>
              <button
                type="button"
                onClick={scrollToGrid}
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#D9F99D] text-[#06371B] text-xs font-black shadow-sm transition cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            {heroProductImage && (
              <div className="hidden sm:block relative z-10 w-40 h-40 md:w-48 md:h-48 rounded-2xl bg-white/95 p-2 shadow-xl rotate-2 shrink-0 overflow-hidden">
                <SafeProductImage
                  src={heroProductImage}
                  alt={shop?.name}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
            )}
          </section>
        )}

        {/* 2. 4-Icon Trust Strip */}
        {!search.trim() && (
          <section className="bg-white rounded-2xl border border-[#06371B]/[0.07] shadow-[0_2px_10px_rgba(6,55,27,0.03)] px-2 py-2.5 grid grid-cols-4 gap-1">
            {TRUST_FEATURES.map((feat) => {
              const IconComp = feat.icon;
              return (
                <div key={feat.title} className="flex flex-col items-center text-center gap-1">
                  <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E9F9EC] flex items-center justify-center">
                    <IconComp className="w-4 h-4 text-[#16A34A] stroke-[2.25]" />
                  </span>
                  <span className="text-[10.5px] sm:text-xs font-bold text-[#0B2917] leading-[1.15]">
                    {feat.title}
                    <br />
                    <span className="text-slate-600 font-semibold">{feat.sub}</span>
                  </span>
                </div>
              );
            })}
          </section>
        )}

        {/* 3. Shop by Category (4-col Grid matching BharatBasket) */}
        {!search.trim() && categoryGridItems.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] sm:text-lg font-black text-[#0B2917] tracking-tight">
                Shop by Category
              </h2>
              <button
                type="button"
                onClick={() => setCategoriesSheetOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16A34A] hover:underline cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {categoryGridItems.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(isSelected ? 'all' : cat.id);
                      setDealsOnly(false);
                      setTimeout(scrollToGrid, 40);
                    }}
                    className={`rounded-2xl p-2 flex flex-col items-center text-center transition-all cursor-pointer active:scale-95 border ${
                      isSelected
                        ? 'bg-[#E9F9EC] border-[#16A34A] shadow-sm'
                        : 'bg-white hover:bg-[#F5FBF6] border-[#06371B]/[0.07] shadow-[0_2px_8px_rgba(6,55,27,0.03)]'
                    }`}
                  >
                    <div className="w-full aspect-square max-h-[76px] rounded-xl bg-[#F4FBF5] flex items-center justify-center mb-1.5 text-3xl sm:text-4xl">
                      {cat.emoji || '🛒'}
                    </div>
                    <span className="text-[10.5px] sm:text-xs font-bold text-[#0B2917] leading-tight line-clamp-2 min-h-[26px] flex items-center">
                      {cat.name}
                    </span>
                  </button>
                );
              })}

              {/* 8th Tile: All Categories */}
              <button
                type="button"
                onClick={() => setCategoriesSheetOpen(true)}
                className="rounded-2xl p-2 flex flex-col items-center text-center transition-all cursor-pointer active:scale-95 border bg-white hover:bg-[#F5FBF6] border-[#06371B]/[0.07] shadow-[0_2px_8px_rgba(6,55,27,0.03)]"
              >
                <div className="w-full aspect-square max-h-[76px] rounded-xl bg-[#E9F9EC] flex items-center justify-center mb-1.5">
                  <LayoutGrid className="w-7 h-7 sm:w-8 sm:h-8 text-[#16A34A] fill-[#16A34A]/20" />
                </div>
                <span className="text-[10.5px] sm:text-xs font-bold text-[#0B2917] leading-tight min-h-[26px] flex items-center">
                  All Categories
                </span>
              </button>
            </div>
          </section>
        )}

        {/* 4. Today's Best Deals + Live Countdown */}
        {!search.trim() && bestDealProducts.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] sm:text-lg font-black text-[#0B2917] tracking-tight">
                Today&apos;s Best Deals
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1F2] border border-rose-200 text-[#E11D48] text-[10.5px] font-extrabold tabular-nums">
                <Clock className="w-3 h-3" />
                <span>Ends in {countdown}</span>
              </span>
            </div>

            <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-1 no-scrollbar">
              {bestDealProducts.map((product) => (
                <div key={`deal-${product.id}`} className="w-[144px] sm:w-[172px] shrink-0">
                  <BBProductCard
                    product={product}
                    currency={currency}
                    cart={cart}
                    onQuickView={setQuickView}
                    compact
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Flash Sale & Golden Big Savings Banners */}
        {!search.trim() && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative rounded-2xl overflow-hidden h-32 sm:h-36 shadow-[0_6px_18px_rgba(22,163,74,0.18)] bg-gradient-to-r from-[#0F7B2D] via-[#16A34A] to-[#22C55E] p-4 sm:p-5 flex flex-col justify-center items-start space-y-1">
              <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-[#F97316]/30 blur-xl" />
              <div className="flex items-center gap-1.5 text-white relative">
                <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
                <h3 className="text-xl font-black italic tracking-tight">Flash Sale</h3>
              </div>
              <p className="text-xs font-semibold text-emerald-100 relative">
                Limited Time Offers on Top Picks
              </p>
              <button
                type="button"
                onClick={() => {
                  setDealsOnly(true);
                  setActiveCategory('all');
                  setTimeout(scrollToGrid, 40);
                }}
                className="relative mt-1 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white text-[#06371B] text-[11px] font-black shadow-sm cursor-pointer active:scale-95 transition-transform"
              >
                <span>Shop Deals</span>
                <ArrowRight className="w-3 h-3 stroke-[2.5]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDealsOnly(true);
                setActiveCategory('all');
                setTimeout(scrollToGrid, 40);
              }}
              className="relative rounded-2xl overflow-hidden h-32 sm:h-36 shadow-sm bg-gradient-to-r from-[#FFF6D6] via-[#FFE58F] to-[#FBBF24] p-4 sm:p-5 flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="space-y-1 max-w-[65%]">
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#B45309]/15 text-[#92400E] text-[9.5px] font-black uppercase tracking-wide">
                  Daily Saver
                </span>
                <h3 className="text-lg sm:text-xl font-black text-[#451A03] leading-tight">
                  Big Savings on Daily Needs
                </h3>
                <p className="text-xs font-semibold text-[#78350F]">
                  Honest local pricing every day
                </p>
              </div>
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/70 flex items-center justify-center text-3xl sm:text-4xl shadow-inner shrink-0">
                🛍️
              </div>
            </button>
          </section>
        )}

        {/* 6. Full Product Catalog Grid */}
        <section ref={gridRef} className="space-y-3 pt-1 scroll-mt-24">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-[16px] sm:text-lg font-black text-[#0B2917] tracking-tight">
              {dealsOnly
                ? '🔥 Hot Deals & Discounts'
                : activeCategory === 'all'
                  ? search
                    ? `Search results (${filteredProducts.length})`
                    : 'All Store Products'
                  : categories.find((c) => c.id === activeCategory)?.name || 'Products'}
            </h2>
            {(dealsOnly || activeCategory !== 'all' || search) && (
              <button
                type="button"
                onClick={handleGoHome}
                className="text-xs font-extrabold text-[#16A34A] hover:underline cursor-pointer"
              >
                Show All ({products.length})
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-[#16A34A]/30 p-12 text-center">
              <ShoppingBasket className="w-10 h-10 text-[#16A34A]/40 mx-auto mb-2" />
              <h3 className="font-extrabold text-[#0B2917]">No items found</h3>
              <p className="text-xs text-slate-500 mt-1">
                {products.length === 0
                  ? 'This shop has not added products yet.'
                  : 'Try another category or clear your search.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {filteredProducts.map((product) => (
                <BBProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  cart={cart}
                  onQuickView={setQuickView}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Signature Floating Pill Cart Bar (BharatBasket BottomCartBar) */}
      {cart.totalCount > 0 && !cartOpen && (
        <div className="fixed bottom-[76px] left-1/2 -translate-x-1/2 z-40 pointer-events-none select-none">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto bg-gradient-to-r from-[#06371B] via-[#0B4D26] to-[#0E5E2F] hover:brightness-110 active:scale-95 transition-all duration-200 rounded-full pl-1.5 pr-4 py-1.5 flex items-center shadow-[0_10px_28px_rgba(6,55,27,0.36)] cursor-pointer border border-white/25 group"
          >
            <div className="flex items-center shrink-0">
              {previewImages.map((it, idx) => (
                <div
                  key={it.id}
                  className={`w-8 h-8 rounded-full bg-white p-0.5 border-2 border-white/95 shadow-sm overflow-hidden flex items-center justify-center shrink-0 ${
                    idx > 0 ? '-ml-3' : ''
                  }`}
                  style={{ zIndex: idx + 1 }}
                >
                  <SafeProductImage
                    src={it.image}
                    alt={it.name}
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-col text-left pl-2.5 pr-1">
              <span className="text-[13px] font-extrabold text-white leading-tight">
                View cart
              </span>
              <span className="text-[10.5px] font-bold text-[#D9F99D] leading-tight mt-0.5">
                {cart.totalCount} {cart.totalCount === 1 ? 'item' : 'items'} •{' '}
                {formatPrice(cart.subtotal, currency)}
              </span>
            </div>

            <ChevronRight className="w-4 h-4 text-[#D9F99D] stroke-[2.75] ml-1 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Clean White Docked 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(6,55,27,0.06)] select-none"
      >
        <div className="max-w-xl mx-auto px-2 py-1.5 grid grid-cols-5 items-center">
          <button
            type="button"
            onClick={handleGoHome}
            className={`flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer ${
              activeCategory === 'all' && !dealsOnly && !categoriesSheetOpen && !infoSheetOpen
                ? 'text-[#16A34A]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <HomeIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setCategoriesSheetOpen(true)}
            className={`flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer ${
              categoriesSheetOpen || activeCategory !== 'all'
                ? 'text-[#16A34A]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Categories</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDealsOnly((v) => !v);
              setActiveCategory('all');
              setTimeout(scrollToGrid, 40);
            }}
            className={`relative flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer ${
              dealsOnly ? 'text-[#16A34A]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="absolute top-0 right-1.5 px-1.5 py-[1px] rounded-full text-[7.5px] font-black uppercase bg-[#16A34A] text-white border border-white">
              HOT
            </span>
            <Tag className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Deals</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center justify-center py-1 rounded-xl text-slate-500 hover:text-[#16A34A] cursor-pointer"
          >
            {cart.totalCount > 0 && (
              <span className="absolute top-0 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#F97316] text-white text-[9px] font-black flex items-center justify-center border border-white">
                {cart.totalCount}
              </span>
            )}
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Cart</span>
          </button>

          <button
            type="button"
            onClick={() => setInfoSheetOpen(true)}
            className={`flex flex-col items-center justify-center py-1 rounded-xl cursor-pointer ${
              infoSheetOpen ? 'text-[#16A34A]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Store className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Store</span>
          </button>
        </div>
      </nav>

      {/* Categories Bottom Sheet */}
      {categoriesSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setCategoriesSheetOpen(false)}
        >
          <div
            className="bg-white w-full max-w-xl rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-[#0B2917]">All Categories</h3>
              <button
                type="button"
                onClick={() => setCategoriesSheetOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-4">
              {[{ id: 'all', name: 'All Items', emoji: '🛒' }, ...categories].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setDealsOnly(false);
                    setCategoriesSheetOpen(false);
                    setTimeout(scrollToGrid, 40);
                  }}
                  className={`p-3 rounded-2xl border flex flex-col items-center text-center gap-1.5 cursor-pointer ${
                    activeCategory === cat.id
                      ? 'bg-[#E9F9EC] border-[#16A34A]'
                      : 'bg-[#F8FAF7] border-slate-200/80 hover:border-[#16A34A]/50'
                  }`}
                >
                  <span className="text-3xl">{cat.emoji || '🏷️'}</span>
                  <span className="text-xs font-bold text-[#0B2917] leading-tight line-clamp-2">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Store Info Modal */}
      {infoSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInfoSheetOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#E9F9EC] text-[#16A34A] px-2.5 py-0.5 rounded-full">
                  Verified Store
                </span>
                <h3 className="text-xl font-black text-[#0B2917] mt-2">{shop?.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setInfoSheetOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {shop?.description || shop?.tagline || 'Fresh everyday items at honest local prices.'}
            </p>
            {(shop?.address || shop?.city) && (
              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#F8FAF7] border border-slate-100 text-sm">
                <MapPin className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span className="font-medium text-slate-700">
                  {[shop.address, shop.city].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
            {shop?.phone && (
              <a
                href={`tel:${shop.phone}`}
                className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Phone className="w-4 h-4" />
                Call {shop.phone}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Product Quick View Modal */}
      {quickView && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickView(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 bg-[#F9FBF9] p-4 flex items-center justify-center">
              <SafeProductImage
                src={quickView.image}
                alt={quickView.name}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setQuickView(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
              {getDiscountPercent(quickView.price, quickView.mrp) > 0 && (
                <span className="absolute top-3 left-3 bg-[#16A34A] text-white text-xs font-black px-2.5 py-1 rounded-full">
                  {getDiscountPercent(quickView.price, quickView.mrp)}% OFF
                </span>
              )}
            </div>
            <div className="p-6 space-y-3">
              {quickView.unit && (
                <span className="text-xs font-bold text-[#16A34A] bg-[#E9F9EC] px-2.5 py-0.5 rounded-full">
                  {quickView.unit}
                </span>
              )}
              <h3 className="text-xl font-black text-[#0B2917]">{quickView.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {quickView.description || 'Quality everyday item available right in our store.'}
              </p>
              <div className="pt-2 flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#0B2917]">
                    {formatPrice(quickView.price, currency)}
                  </span>
                  {getDiscountPercent(quickView.price, quickView.mrp) > 0 && (
                    <span className="text-sm text-slate-400 line-through">
                      {formatPrice(quickView.mrp, currency)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={quickView.inStock === false}
                  onClick={() => {
                    cart.add(quickView);
                    setQuickView(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:bg-slate-300 text-white font-extrabold text-sm transition cursor-pointer"
                >
                  {quickView.inStock === false ? 'Sold Out' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-[#F8FAF7]">
              <h3 className="font-black text-lg text-[#0B2917] flex items-center gap-2">
                <ShoppingBasket className="w-5 h-5 text-[#16A34A]" />
                Your Basket ({cart.totalCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderDone ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <CheckCircle2 className="w-16 h-16 text-[#16A34A] mb-3" />
                <h4 className="text-xl font-black text-[#0B2917]">Order Placed!</h4>
                <p className="text-sm text-slate-500 mt-1">
                  Thank you for ordering from {shop?.name}.
                </p>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <ShoppingBag className="w-12 h-12 text-slate-200 mb-3" />
                <p className="font-extrabold text-[#0B2917]">Your basket is empty</p>
                <p className="text-xs text-slate-400 mt-1">Add fresh items to place an order.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F8FAF7]">
                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#06371B]/[0.07]"
                    >
                      <div className="w-14 h-14 rounded-xl bg-[#F9FBF9] p-1 shrink-0 flex items-center justify-center">
                        <SafeProductImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-sm text-[#0B2917] truncate">{item.name}</p>
                        <p className="text-xs font-semibold text-slate-500">
                          {formatPrice(item.price, currency)} {item.unit && `(${item.unit})`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => cart.decrement(item.id)}
                          className="w-7 h-7 rounded-lg bg-[#E9F9EC] text-[#06371B] flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-black">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => cart.add(item)}
                          className="w-7 h-7 rounded-lg bg-[#16A34A] text-white flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => cart.remove(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 ml-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 border-t border-slate-100 space-y-3 bg-white">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A34A]"
                  />
                  <div className="flex items-center justify-between text-base font-black text-[#0B2917]">
                    <span>Bill Total</span>
                    <span>{formatPrice(cart.subtotal, currency)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#06371B] to-[#16A34A] hover:brightness-110 text-white font-black text-sm flex items-center justify-center gap-2 transition shadow-md cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {whatsappUrl ? 'Order on WhatsApp' : 'Place Order'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
