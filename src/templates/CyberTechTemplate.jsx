import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Zap,
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { formatPrice } from '../lib/api';
import {
  buildWhatsAppOrderUrl,
  getDiscountPercent,
  SafeProductImage,
  ShopLogoBadge,
  useStoreCart,
} from './StorefrontShared';

export default function CyberTechTemplate({ shop, categories = [], products = [], isPreview = false }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [done, setDone] = useState(false);

  const cart = useStoreCart(isPreview ? null : `cart_${shop?.slug || 'tech'}`);
  const currency = shop?.currency || '₹';

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'all' || p.categoryId === selectedCat;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.unit || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, selectedCat, search]);

  const spotlight = products.find((p) => p.featured) || products[0];
  const whatsappUrl = buildWhatsAppOrderUrl(shop, cart.items, cart.subtotal);

  const handleCheckout = () => {
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } else {
      setDone(true);
      setTimeout(() => {
        setDone(false);
        cart.clear();
        setCartOpen(false);
      }, 2200);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 font-sans pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#070b14]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 flex items-center justify-center shrink-0 overflow-hidden">
              <ShopLogoBadge shop={shop} fallback={<Zap className="w-5 h-5 fill-current" />} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg tracking-tight truncate">
                {shop?.name || 'VoltGrid Gear'}
              </h1>
              <p className="text-[11px] text-cyan-400 font-medium tracking-wide uppercase">
                Verified Tech Store
              </p>
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-sm relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gadgets, specs..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-4 py-2 rounded-lg text-sm font-bold transition shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{cart.totalCount}</span>
          </button>
        </div>
      </header>

      {/* Hero Spotlight */}
      <section className="max-w-6xl mx-auto px-4 pt-6 pb-4">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0d1526] to-[#0b1021] p-6 sm:p-10">
          <div className="absolute -top-20 -right-10 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 left-10 w-64 h-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

          <div className="relative grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Direct Warranty & Fast Dispatch
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-white">
                {shop?.name || 'Next-Gen Gear'}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base max-w-lg leading-relaxed">
                {shop?.tagline ||
                  'Curated audio, wearables, desk setups, and everyday tech essentials.'}
              </p>
              <div className="pt-2 md:hidden relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search gadgets..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-950/70 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {spotlight && (
              <div className="md:col-span-5 hidden sm:block">
                <div className="rounded-2xl border border-slate-700/80 bg-slate-950/70 p-4 backdrop-blur">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 mb-3">
                    <SafeProductImage
                      src={spotlight.image}
                      alt={spotlight.name}
                      dark
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-semibold">
                        Featured Drop
                      </p>
                      <p className="font-display font-bold truncate">{spotlight.name}</p>
                    </div>
                    <span className="font-bold text-cyan-300 shrink-0">
                      {formatPrice(spotlight.price, currency)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedCat('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition ${
              selectedCat === 'all'
                ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-cyan-500/60'
            }`}
          >
            All Gear
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition flex items-center gap-1.5 ${
                selectedCat === cat.id
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-cyan-500/60'
              }`}
            >
              <span>{cat.emoji || '⚡'}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <main className="max-w-6xl mx-auto px-4 py-3">
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-14 text-center">
            <Zap className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="font-display font-semibold text-slate-300">No gear matches your filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => {
              const discount = getDiscountPercent(product.price, product.mrp);
              const qty = cart.getQty(product.id);
              const outOfStock = product.inStock === false;
              return (
                <article
                  key={product.id}
                  className="group rounded-2xl border border-slate-800 hover:border-cyan-500/60 bg-slate-900/70 overflow-hidden flex flex-col transition"
                >
                  <button
                    onClick={() => setActiveProduct(product)}
                    className="relative aspect-[4/3] overflow-hidden bg-slate-950"
                  >
                    <SafeProductImage
                      src={product.image}
                      alt={product.name}
                      dark
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    {discount > 0 && (
                      <span className="absolute top-3 left-3 bg-cyan-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-md">
                        SAVE {discount}%
                      </span>
                    )}
                    {product.unit && (
                      <span className="absolute bottom-3 left-3 bg-slate-950/85 border border-slate-700 text-cyan-300 text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                        {product.unit}
                      </span>
                    )}
                  </button>

                  <div className="p-4 flex flex-col flex-1">
                    <button
                      onClick={() => setActiveProduct(product)}
                      className="text-left font-display font-bold text-base text-white hover:text-cyan-300 transition line-clamp-1"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 flex-1">
                      {product.description || 'High-performance tech accessory.'}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-display font-bold text-lg text-white">
                          {formatPrice(product.price, currency)}
                        </p>
                        {discount > 0 && (
                          <p className="text-xs text-slate-500 line-through">
                            {formatPrice(product.mrp, currency)}
                          </p>
                        )}
                      </div>

                      {outOfStock ? (
                        <span className="text-xs text-slate-500 font-semibold">Sold Out</span>
                      ) : qty > 0 ? (
                        <div className="flex items-center rounded-lg bg-slate-800 border border-slate-700">
                          <button
                            onClick={() => cart.decrement(product.id)}
                            className="p-2 hover:text-cyan-300"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold">{qty}</span>
                          <button
                            onClick={() => cart.add(product)}
                            className="p-2 hover:text-cyan-300"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => cart.add(product)}
                          className="px-4 py-2 rounded-lg bg-cyan-400/10 hover:bg-cyan-400 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 text-xs font-bold transition"
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-slate-950">
              <SafeProductImage
                src={activeProduct.image}
                alt={activeProduct.name}
                dark
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setActiveProduct(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/90 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              {activeProduct.unit && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  {activeProduct.unit}
                </span>
              )}
              <h3 className="font-display text-2xl font-bold">{activeProduct.name}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {activeProduct.description || 'Official warranty product.'}
              </p>
              <div className="pt-3 flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-cyan-300">
                  {formatPrice(activeProduct.price, currency)}
                </span>
                <button
                  disabled={activeProduct.inStock === false}
                  onClick={() => {
                    cart.add(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="px-6 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-700 text-slate-950 font-bold text-sm transition"
                >
                  {activeProduct.inStock === false ? 'Sold Out' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="bg-[#0c1220] border-l border-slate-800 w-full max-w-md h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Cart ({cart.totalCount})</h3>
              <button onClick={() => setCartOpen(false)} className="p-1.5 hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            {done ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <CheckCircle2 className="w-14 h-14 text-cyan-400 mb-3" />
                <p className="font-display text-xl font-bold">Order Submitted</p>
                <p className="text-sm text-slate-400 mt-1">Thanks for ordering from {shop?.name}.</p>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <ShoppingCart className="w-10 h-10 mb-2 opacity-50" />
                <p>No gadgets in your cart yet.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800"
                    >
                      <SafeProductImage
                        src={item.image}
                        alt={item.name}
                        dark
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{item.name}</p>
                        <p className="text-xs text-cyan-400">{formatPrice(item.price, currency)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => cart.decrement(item.id)}
                          className="w-7 h-7 rounded bg-slate-800 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                        <button
                          onClick={() => cart.add(item)}
                          className="w-7 h-7 rounded bg-cyan-400 text-slate-950 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => cart.remove(item.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-5 border-t border-slate-800 space-y-3">
                  <div className="flex items-center justify-between font-display font-bold text-lg">
                    <span>Total</span>
                    <span className="text-cyan-300">{formatPrice(cart.subtotal, currency)}</span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {whatsappUrl ? 'Order on WhatsApp' : 'Confirm Order'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <footer className="max-w-6xl mx-auto px-4 pt-12 text-center text-xs text-slate-500">
        <p className="font-display text-slate-300">{shop?.name}</p>
        {shop?.phone && <p className="mt-1">Support: {shop.phone}</p>}
        <p className="mt-2">Powered by ShopLaunch</p>
      </footer>
    </div>
  );
}
