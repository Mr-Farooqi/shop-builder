import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Phone,
  MapPin,
  Store,
  Trash2,
  MessageCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '../lib/api';
import {
  buildWhatsAppOrderUrl,
  getDiscountPercent,
  SafeProductImage,
  ShopLogoBadge,
  useStoreCart,
} from './StorefrontShared';

export default function ModernMartTemplate({ shop, categories = [], products = [], isPreview = false }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const cart = useStoreCart(isPreview ? null : `cart_${shop?.slug || 'mart'}`);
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

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 4),
    [products]
  );

  const whatsappUrl = buildWhatsAppOrderUrl(shop, cart.items, cart.subtotal, customerName);

  const handleCheckout = () => {
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } else {
      setOrderPlaced(true);
      setTimeout(() => {
        setOrderPlaced(false);
        cart.clear();
        setCartOpen(false);
      }, 2200);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9f7] text-slate-900 font-sans pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0 overflow-hidden">
              <ShopLogoBadge shop={shop} fallback={<Store className="w-5 h-5" />} />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg leading-tight truncate text-slate-900">
                {shop?.name || 'FreshCart Store'}
              </h1>
              {shop?.city ? (
                <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                  {shop.city}
                </p>
              ) : (
                <p className="text-xs text-emerald-600 font-medium">Open for orders</p>
              )}
            </div>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search groceries, snacks, items..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border border-transparent focus:bg-white focus:border-emerald-500 focus:outline-none text-sm transition"
            />
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-full text-sm font-semibold shadow-sm transition shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {cart.totalCount}
            </span>
          </button>
        </div>

        {/* Mobile search */}
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="max-w-6xl mx-auto px-4 pt-5 pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 text-white p-6 sm:p-10 shadow-lg">
          <div className="absolute -right-12 -top-12 w-60 h-60 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute right-8 bottom-0 w-44 h-44 rounded-full bg-lime-300/15 blur-xl" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 backdrop-blur px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-lime-300" />
              Direct from store • Fast local service
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {shop?.name || 'Your Neighbourhood Mart'}
            </h2>
            <p className="mt-2.5 text-emerald-50 text-sm sm:text-base max-w-xl leading-relaxed">
              {shop?.tagline ||
                'Shop fresh everyday essentials directly from our catalog and send your order in seconds.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {shop?.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  className="inline-flex items-center gap-2 bg-white text-emerald-800 font-semibold text-sm px-4 py-2 rounded-full hover:bg-emerald-50 transition"
                >
                  <Phone className="w-4 h-4" />
                  {shop.phone}
                </a>
              )}
              {shop?.address && (
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-emerald-100">
                  <MapPin className="w-4 h-4" />
                  {shop.address}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills */}
      <section className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSelectedCat('all')}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition ${
              selectedCat === 'all'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
            }`}
          >
            All Items ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition flex items-center gap-1.5 ${
                selectedCat === cat.id
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <span>{cat.emoji || '🏷️'}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      <main className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {selectedCat === 'all'
              ? search
                ? `Search results (${filteredProducts.length})`
                : featuredProducts.length > 0
                  ? 'Store Catalog'
                  : 'All Products'
              : categories.find((c) => c.id === selectedCat)?.name || 'Products'}
          </h3>
          <span className="text-xs font-medium text-slate-500">
            {filteredProducts.length} items
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-emerald-200 p-12 text-center">
            <Store className="w-10 h-10 text-emerald-300 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800">No products found</h4>
            <p className="text-sm text-slate-500 mt-1">
              {products.length === 0
                ? 'This shop has not added products yet. Check back soon!'
                : 'Try another category or clear your search.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => {
              const discount = getDiscountPercent(product.price, product.mrp);
              const qty = cart.getQty(product.id);
              const outOfStock = product.inStock === false;
              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition overflow-hidden flex flex-col"
                >
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square overflow-hidden bg-slate-50 text-left"
                  >
                    <SafeProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    {discount > 0 && (
                      <span className="absolute top-2.5 left-2.5 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {discount}% OFF
                      </span>
                    )}
                    {outOfStock && (
                      <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
                        <span className="bg-slate-900 text-white text-xs font-semibold px-3 py-1 rounded-full">
                          Out of stock
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="p-3.5 flex flex-col flex-1">
                    {product.unit && (
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 self-start px-2 py-0.5 rounded-md mb-1.5">
                        {product.unit}
                      </span>
                    )}
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="text-left font-semibold text-sm text-slate-900 leading-snug line-clamp-2 hover:text-emerald-700 transition"
                    >
                      {product.name}
                    </button>

                    <div className="mt-auto pt-3 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-base font-extrabold text-slate-900">
                          {formatPrice(product.price, currency)}
                        </div>
                        {discount > 0 && (
                          <div className="text-xs text-slate-400 line-through">
                            {formatPrice(product.mrp, currency)}
                          </div>
                        )}
                      </div>

                      {outOfStock ? (
                        <span className="text-xs font-medium text-slate-400">Unavailable</span>
                      ) : qty > 0 ? (
                        <div className="flex items-center bg-emerald-600 text-white rounded-xl overflow-hidden shadow-sm">
                          <button
                            onClick={() => cart.decrement(product.id)}
                            className="p-1.5 hover:bg-emerald-700 transition"
                            aria-label="Decrease"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold">{qty}</span>
                          <button
                            onClick={() => cart.add(product)}
                            className="p-1.5 hover:bg-emerald-700 transition"
                            aria-label="Increase"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => cart.add(product)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-bold transition"
                        >
                          + Add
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

      {/* Floating Mobile Cart Bar */}
      {cart.totalCount > 0 && !cartOpen && (
        <div className="fixed bottom-4 inset-x-4 z-30 max-w-md mx-auto">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center justify-between transition"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-white/20 px-2.5 py-1 rounded-lg text-xs font-bold">
                {cart.totalCount} {cart.totalCount === 1 ? 'item' : 'items'}
              </span>
              <span className="font-bold">{formatPrice(cart.subtotal, currency)}</span>
            </div>
            <span className="text-sm font-semibold">View Cart →</span>
          </button>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-slate-100">
              <SafeProductImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {selectedProduct.unit && (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {selectedProduct.unit}
                </span>
              )}
              <h3 className="text-xl font-bold text-slate-900 mt-2">{selectedProduct.name}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {selectedProduct.description || 'Quality product available right in our store.'}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {formatPrice(selectedProduct.price, currency)}
                  </span>
                  {getDiscountPercent(selectedProduct.price, selectedProduct.mrp) > 0 && (
                    <span className="ml-2 text-sm text-slate-400 line-through">
                      {formatPrice(selectedProduct.mrp, currency)}
                    </span>
                  )}
                </div>
                <button
                  disabled={selectedProduct.inStock === false}
                  onClick={() => {
                    cart.add(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-sm transition"
                >
                  {selectedProduct.inStock === false ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end animate-fade-in"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                Your Cart ({cart.totalCount})
              </h3>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderPlaced ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mb-3" />
                <h4 className="text-xl font-bold">Order Request Sent!</h4>
                <p className="text-sm text-slate-500 mt-1">
                  Thank you for shopping at {shop?.name}.
                </p>
              </div>
            ) : cart.items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <ShoppingBag className="w-12 h-12 text-slate-200 mb-3" />
                <p className="font-semibold text-slate-700">Your cart is empty</p>
                <p className="text-sm text-slate-400 mt-1">Add products to get started.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100"
                    >
                      <SafeProductImage
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatPrice(item.price, currency)} {item.unit && `• ${item.unit}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => cart.decrement(item.id)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                        <button
                          onClick={() => cart.add(item)}
                          className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => cart.remove(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 ml-1"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex items-center justify-between text-base font-extrabold">
                    <span>Subtotal</span>
                    <span>{formatPrice(cart.subtotal, currency)}</span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {whatsappUrl ? 'Send Order on WhatsApp' : 'Confirm Order'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 pt-10 text-center text-xs text-slate-400">
        <p className="font-medium text-slate-500">{shop?.name}</p>
        {shop?.address && <p className="mt-1">{shop.address}</p>}
        <p className="mt-2">Online storefront powered by ShopLaunch</p>
      </footer>
    </div>
  );
}
