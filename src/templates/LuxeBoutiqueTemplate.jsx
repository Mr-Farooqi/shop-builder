import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Phone,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import { formatPrice } from '../lib/api';
import {
  buildWhatsAppOrderUrl,
  getDiscountPercent,
  SafeProductImage,
  ShopLogoBadge,
  useStoreCart,
} from './StorefrontShared';

export default function LuxeBoutiqueTemplate({ shop, categories = [], products = [], isPreview = false }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [orderDone, setOrderDone] = useState(false);

  const cart = useStoreCart(isPreview ? null : `cart_${shop?.slug || 'luxe'}`);
  const currency = shop?.currency || '₹';

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'all' || p.categoryId === selectedCat;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, selectedCat, search]);

  const heroImage =
    products.find((p) => p.featured && p.image)?.image ||
    products.find((p) => p.image)?.image ||
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80';

  const whatsappUrl = buildWhatsAppOrderUrl(shop, cart.items, cart.subtotal);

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

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 font-sans pb-16">
      {/* Announcement Bar */}
      <div className="bg-stone-900 text-[#f5efe6] text-[11px] uppercase tracking-[0.22em] text-center py-2 px-4">
        {shop?.city ? `Curated in ${shop.city} • Direct Boutique Orders` : 'Curated Collection • Direct Boutique Orders'}
      </div>

      {/* Editorial Header */}
      <header className="sticky top-0 z-30 bg-[#faf7f2]/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="text-stone-700 hover:text-stone-950 transition flex items-center gap-1.5 text-xs uppercase tracking-widest"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <div className="flex items-center justify-center gap-2.5 min-w-0">
            {shop?.logo && (
              <div className="w-8 h-8 rounded-full overflow-hidden border border-stone-300 shrink-0 bg-white">
                <ShopLogoBadge shop={shop} />
              </div>
            )}
            <h1 className="font-serif text-xl sm:text-3xl font-semibold tracking-tight text-stone-900 text-center truncate">
              {shop?.name || 'Velvet Atelier'}
            </h1>
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-stone-900 hover:text-amber-800 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span>({cart.totalCount})</span>
          </button>
        </div>

        {searchOpen && (
          <div className="border-t border-stone-200/70 bg-white px-5 py-3">
            <div className="max-w-xl mx-auto relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pieces, fabrics, styles..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-transparent border-b border-stone-300 focus:border-stone-900 focus:outline-none"
              />
            </div>
          </div>
        )}
      </header>

      {/* Editorial Hero */}
      <section className="max-w-6xl mx-auto px-5 py-8 sm:py-12">
        <div className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.25em] text-amber-800 font-semibold">
              Seasonal Showcase
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.1] text-stone-900">
              {shop?.name || 'Timeless Craft'}
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-md">
              {shop?.tagline ||
                'Thoughtfully chosen pieces designed for quiet elegance and everyday wear.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#atelier-collection"
                className="inline-block bg-stone-900 hover:bg-amber-900 text-[#faf7f2] px-7 py-3 text-xs uppercase tracking-[0.2em] font-semibold transition"
              >
                Explore Collection
              </a>
              {shop?.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  className="inline-flex items-center gap-2 border border-stone-300 hover:border-stone-900 px-5 py-3 text-xs uppercase tracking-[0.16em] font-semibold transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Concierge
                </a>
              )}
            </div>
          </div>
          <div className="md:col-span-6">
            <div className="relative aspect-[4/3] md:aspect-[4/5] max-h-[500px] w-full overflow-hidden bg-stone-200">
              <SafeProductImage
                src={heroImage}
                alt={shop?.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 border-[12px] border-white/25 pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Collection Filter */}
      <section id="atelier-collection" className="max-w-6xl mx-auto px-5 pt-6 pb-4">
        <div className="border-y border-stone-200 py-4 flex items-center justify-center flex-wrap gap-5 sm:gap-8">
          <button
            onClick={() => setSelectedCat('all')}
            className={`text-xs uppercase tracking-[0.2em] pb-1 border-b-2 transition ${
              selectedCat === 'all'
                ? 'border-stone-900 text-stone-900 font-semibold'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            All Pieces
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`text-xs uppercase tracking-[0.2em] pb-1 border-b-2 transition ${
                selectedCat === cat.id
                  ? 'border-stone-900 text-stone-900 font-semibold'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Lookbook Product Grid */}
      <main className="max-w-6xl mx-auto px-5 py-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-stone-300">
            <p className="font-serif text-xl text-stone-700">Collection arriving soon</p>
            <p className="text-xs uppercase tracking-widest text-stone-400 mt-2">
              {products.length === 0 ? 'No items listed yet' : 'Try clearing your filter'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-8">
            {filteredProducts.map((product) => {
              const discount = getDiscountPercent(product.price, product.mrp);
              const outOfStock = product.inStock === false;
              return (
                <article key={product.id} className="group flex flex-col">
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone-200/70 mb-4">
                    <button
                      onClick={() => setQuickView(product)}
                      className="w-full h-full block"
                    >
                      <SafeProductImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </button>
                    {discount > 0 && (
                      <span className="absolute top-3 left-3 bg-stone-900 text-[#faf7f2] text-[10px] uppercase tracking-widest px-2.5 py-1">
                        -{discount}%
                      </span>
                    )}
                    <button
                      disabled={outOfStock}
                      onClick={() => cart.add(product)}
                      className="absolute inset-x-3 bottom-3 bg-[#faf7f2]/95 hover:bg-stone-900 hover:text-white disabled:opacity-60 text-stone-900 py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold transition opacity-95 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      {outOfStock ? 'Sold Out' : 'Add to Bag'}
                    </button>
                  </div>

                  <div className="text-center space-y-1">
                    {product.unit && (
                      <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400">
                        {product.unit}
                      </p>
                    )}
                    <button
                      onClick={() => setQuickView(product)}
                      className="font-serif text-base sm:text-lg text-stone-900 hover:text-amber-800 transition"
                    >
                      {product.name}
                    </button>
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <span className="font-medium text-stone-900">
                        {formatPrice(product.price, currency)}
                      </span>
                      {discount > 0 && (
                        <span className="text-stone-400 line-through text-xs">
                          {formatPrice(product.mrp, currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Quick View Modal */}
      {quickView && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setQuickView(null)}
        >
          <div
            className="bg-[#faf7f2] max-w-2xl w-full grid sm:grid-cols-2 overflow-hidden shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] sm:aspect-auto bg-stone-200">
              <SafeProductImage
                src={quickView.image}
                alt={quickView.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex flex-col">
              <button
                onClick={() => setQuickView(null)}
                className="self-end text-stone-400 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="my-auto space-y-3 py-4">
                {quickView.unit && (
                  <p className="text-[11px] uppercase tracking-[0.2em] text-amber-800">
                    {quickView.unit}
                  </p>
                )}
                <h3 className="font-serif text-2xl sm:text-3xl text-stone-900">
                  {quickView.name}
                </h3>
                <div className="flex items-center gap-3 text-lg">
                  <span className="font-semibold">{formatPrice(quickView.price, currency)}</span>
                  {getDiscountPercent(quickView.price, quickView.mrp) > 0 && (
                    <span className="text-sm text-stone-400 line-through">
                      {formatPrice(quickView.mrp, currency)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-stone-600 leading-relaxed pt-2">
                  {quickView.description || 'Crafted piece from our boutique collection.'}
                </p>
              </div>
              <button
                disabled={quickView.inStock === false}
                onClick={() => {
                  cart.add(quickView);
                  setQuickView(null);
                  setCartOpen(true);
                }}
                className="w-full bg-stone-900 hover:bg-amber-900 disabled:bg-stone-300 text-white py-3.5 text-xs uppercase tracking-[0.2em] font-semibold transition"
              >
                {quickView.inStock === false ? 'Sold Out' : 'Add to Bag'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bag Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="bg-[#faf7f2] w-full max-w-md h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-serif text-xl">Your Bag ({cart.totalCount})</h3>
              <button onClick={() => setCartOpen(false)} className="p-1.5 hover:bg-stone-200/70">
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderDone ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-amber-800 mb-3" />
                <p className="font-serif text-2xl">Reservation Received</p>
                <p className="text-sm text-stone-500 mt-1">We will reach out shortly.</p>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <ShoppingBag className="w-10 h-10 text-stone-300 mb-3" />
                <p className="font-serif text-lg text-stone-600">Your bag is empty</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-4 pb-4 border-b border-stone-200/70">
                      <SafeProductImage
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 object-cover shrink-0 bg-stone-200"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <p className="font-serif text-base leading-tight">{item.name}</p>
                          <p className="text-xs text-stone-500 mt-1">
                            {formatPrice(item.price, currency)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-stone-300">
                            <button onClick={() => cart.decrement(item.id)} className="px-2 py-1">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium">{item.qty}</span>
                            <button onClick={() => cart.add(item)} className="px-2 py-1">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => cart.remove(item.id)}
                            className="text-stone-400 hover:text-rose-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-6 border-t border-stone-200 space-y-4">
                  <div className="flex items-center justify-between text-sm uppercase tracking-widest">
                    <span>Total</span>
                    <span className="font-bold text-base">
                      {formatPrice(cart.subtotal, currency)}
                    </span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3.5 bg-stone-900 hover:bg-amber-900 text-white text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {whatsappUrl ? 'Order via WhatsApp' : 'Place Order Request'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-200 mt-12 pt-10 px-5 text-center space-y-2">
        <p className="font-serif text-xl">{shop?.name}</p>
        {shop?.address && (
          <p className="text-xs text-stone-500 flex items-center justify-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {shop.address}
          </p>
        )}
        <p className="text-[11px] uppercase tracking-[0.2em] text-stone-400 pt-2">
          Powered by ShopLaunch
        </p>
      </footer>
    </div>
  );
}
