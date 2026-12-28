import { useEffect, useMemo, useState } from 'react';
import { Package } from 'lucide-react';

export function useStoreCart(storageKey) {
  const [items, setItems] = useState(() => {
    if (!storageKey) return [];
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items, storageKey]);

  const add = (product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          unit: product.unit || '',
          image: product.image || '',
          qty: 1,
        },
      ];
    });
  };

  const decrement = (productId) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === productId ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const remove = (productId) => {
    setItems((prev) => prev.filter((i) => i.id !== productId));
  };

  const clear = () => setItems([]);

  const getQty = (productId) => items.find((i) => i.id === productId)?.qty || 0;

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items]);

  return { items, add, decrement, remove, clear, getQty, totalCount, subtotal };
}

export function buildWhatsAppOrderUrl(shop, items, subtotal, customerName = '', note = '') {
  const digits = String(shop?.phone || '').replace(/\D/g, '');
  if (!digits) return null;
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const currency = shop?.currency || '₹';
  const lines = [
    `Hello *${shop.name}*, I would like to place an order:`,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name}${item.unit ? ` (${item.unit})` : ''} x ${item.qty} = ${currency}${(
          item.price * item.qty
        ).toLocaleString('en-IN')}`
    ),
    '',
    `*Total: ${currency}${subtotal.toLocaleString('en-IN')}*`,
  ];
  if (customerName.trim()) lines.push(`Name: ${customerName.trim()}`);
  if (note.trim()) lines.push(`Note: ${note.trim()}`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function getDiscountPercent(price, mrp) {
  const p = Number(price);
  const m = Number(mrp);
  if (!m || m <= p) return 0;
  return Math.round(((m - p) / m) * 100);
}

export function SafeProductImage({ src, alt, className = '', dark = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center ${
          dark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
        } ${className}`}
      >
        <Package className="w-8 h-8 opacity-60" />
        <span className="text-[11px] font-medium mt-1 opacity-70 truncate max-w-[80%]">
          {alt || 'Product'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ShopLogoBadge({ shop, className = '', fallback = null }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [shop?.logo]);

  if (!shop?.logo || failed) {
    return fallback;
  }

  return (
    <img
      src={shop.logo}
      alt={shop?.name || 'Shop Logo'}
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
