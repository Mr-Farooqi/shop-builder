import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { createToken, hashPassword, requireAuth, verifyPassword } from './auth.js';
import {
  ensureUniqueSlug,
  isSlugAvailable,
  loadDb,
  makeId,
  sanitizeSeller,
  saveDb,
  slugify,
} from './db.js';
import { getTemplateById, isValidTemplateId, TEMPLATES } from './templates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = Boolean(process.env.VERCEL);
export const UPLOADS_DIR = IS_VERCEL ? '/tmp/shoplaunch/uploads' : path.join(__dirname, 'uploads');

// Ensure database initializes immediately on startup
loadDb();

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

if (!IS_VERCEL) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  app.use('/uploads', express.static(UPLOADS_DIR));
}

// Multer setup for product/shop image uploads
// On Vercel serverless, store in memory and return a base64 data URI so images render reliably.
const storage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
        cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
      },
    });

const upload = multer({
  storage,
  limits: { fileSize: IS_VERCEL ? 2 * 1024 * 1024 : 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (PNG, JPG, WebP, GIF) are allowed.'));
    }
  },
});

function getShopStats(db, shopId) {
  const categories = db.categories.filter((c) => c.shopId === shopId);
  const products = db.products.filter((p) => p.shopId === shopId);
  return {
    totalCategories: categories.length,
    activeCategories: categories.filter((c) => c.active !== false).length,
    totalProducts: products.length,
    inStockProducts: products.filter((p) => p.inStock !== false).length,
    featuredProducts: products.filter((p) => p.featured).length,
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'shoplaunch-builder',
    runtime: IS_VERCEL ? 'vercel-serverless' : 'node-server',
    time: new Date().toISOString(),
  });
});

// ======================== PUBLIC ROUTES ========================

app.get('/api/public/templates', (_req, res) => {
  const summaries = TEMPLATES.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    badge: t.badge,
    tagline: t.tagline,
    accent: t.accent,
    themeMode: t.themeMode,
    features: t.features,
    sampleCount: t.sampleProducts.length,
    previewImage: t.sampleProducts[0]?.image || '',
  }));
  res.json({ templates: summaries });
});

app.get('/api/public/templates/:templateId/demo', (req, res) => {
  const tpl = getTemplateById(req.params.templateId);
  if (!tpl) {
    return res.status(404).json({ error: 'Template not found.' });
  }
  const categories = tpl.sampleCategories.map((c, idx) => ({
    id: `demo_cat_${idx + 1}`,
    name: c.name,
    emoji: c.emoji,
    description: c.description,
    sortOrder: idx + 1,
    active: true,
  }));
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  const products = tpl.sampleProducts.map((p, idx) => ({
    id: `demo_prod_${idx + 1}`,
    categoryId: catMap[p.category] || null,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    unit: p.unit,
    description: p.description,
    image: p.image,
    featured: p.featured,
    inStock: p.inStock,
  }));
  res.json({
    template: {
      id: tpl.id,
      name: tpl.name,
      category: tpl.category,
      accent: tpl.accent,
      themeMode: tpl.themeMode,
    },
    shop: {
      ...tpl.sampleShop,
      slug: `demo-${tpl.id}`,
      activeTemplate: tpl.id,
      isPublished: true,
    },
    categories,
    products,
  });
});

app.get('/api/public/check-slug', (req, res) => {
  const raw = String(req.query.slug || '');
  const excludeShopId = req.query.excludeShopId ? String(req.query.excludeShopId) : null;
  const slug = slugify(raw);
  if (!slug || slug.length < 2) {
    return res.json({ available: false, slug, reason: 'Use at least 2 letters or numbers.' });
  }
  const reserved = ['login', 'register', 'dashboard', 'demo', 'api', 'uploads', 'admin'];
  if (reserved.includes(slug)) {
    return res.json({ available: false, slug, reason: 'This link name is reserved.' });
  }
  const available = isSlugAvailable(slug, excludeShopId);
  res.json({ available, slug, reason: available ? null : 'Already taken by another shop.' });
});

app.get('/api/public/shops/:slug', (req, res) => {
  const db = loadDb();
  const slug = slugify(req.params.slug);
  const shop = db.shops.find((s) => s.slug === slug);
  if (!shop) {
    return res.status(404).json({ error: 'Shop not found.' });
  }
  if (!shop.activeTemplate || !shop.isPublished) {
    return res.json({
      status: 'draft',
      shop: {
        name: shop.name,
        slug: shop.slug,
        tagline: shop.tagline,
        activeTemplate: shop.activeTemplate,
        isPublished: shop.isPublished,
      },
      categories: [],
      products: [],
    });
  }
  const categories = db.categories
    .filter((c) => c.shopId === shop.id && c.active !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const activeCatIds = new Set(categories.map((c) => c.id));
  const products = db.products
    .filter((p) => p.shopId === shop.id && (!p.categoryId || activeCatIds.has(p.categoryId)))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

  res.json({
    status: 'live',
    shop: {
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      tagline: shop.tagline,
      description: shop.description,
      phone: shop.phone,
      address: shop.address,
      city: shop.city,
      currency: shop.currency || '₹',
      logo: shop.logo || '',
      updatedAt: shop.updatedAt || shop.createdAt || '',
      activeTemplate: shop.activeTemplate,
      isPublished: shop.isPublished,
    },
    categories,
    products,
  });
});

function resolveShopLogoInfo(shop) {
  const logo = String(shop?.logo || '').trim();
  if (!logo) return null;
  if (logo.startsWith('data:image/')) {
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(logo);
    if (!match) return null;
    return { kind: 'data', mime: match[1], buffer: Buffer.from(match[2], 'base64') };
  }
  if (logo.startsWith('/uploads/')) {
    const safeName = path.basename(logo);
    const fullPath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(fullPath)) return null;
    const ext = path.extname(safeName).toLowerCase();
    const mime =
      ext === '.jpg' || ext === '.jpeg'
        ? 'image/jpeg'
        : ext === '.webp'
          ? 'image/webp'
          : ext === '.gif'
            ? 'image/gif'
            : 'image/png';
    return { kind: 'file', mime, fullPath };
  }
  if (/^https?:\/\//i.test(logo)) {
    const cleanUrl = logo.split('?')[0].toLowerCase();
    const mime = cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg')
      ? 'image/jpeg'
      : cleanUrl.endsWith('.webp')
        ? 'image/webp'
        : 'image/png';
    return { kind: 'external', mime, url: logo };
  }
  return null;
}

app.get('/api/public/shops/:slug/icon', (req, res) => {
  const db = loadDb();
  const slug = slugify(req.params.slug);
  const shop = db.shops.find((s) => s.slug === slug);
  if (!shop) return res.status(404).json({ error: 'Shop not found.' });

  const info = resolveShopLogoInfo(shop);
  if (!info) {
    return res.redirect(302, '/icons/icon-512.png');
  }
  if (info.kind === 'data') {
    res.setHeader('Content-Type', info.mime);
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.send(info.buffer);
  }
  if (info.kind === 'file') {
    res.setHeader('Content-Type', info.mime);
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.sendFile(info.fullPath);
  }
  return res.redirect(302, info.url);
});

app.get('/api/public/shops/:slug/manifest.json', (req, res) => {
  const db = loadDb();
  const slug = slugify(req.params.slug);
  const shop = db.shops.find((s) => s.slug === slug);
  if (!shop) {
    return res.status(404).json({ error: 'Shop not found.' });
  }
  const tplThemes = {
    'bharat-basket': { theme: '#16A34A', bg: '#F8FAF7' },
    'modern-mart': { theme: '#059669', bg: '#f6f9f7' },
    'luxe-boutique': { theme: '#1c1917', bg: '#faf7f2' },
    'cyber-tech': { theme: '#06b6d4', bg: '#070b14' },
  };
  const colors = tplThemes[shop.activeTemplate] || tplThemes['bharat-basket'];
  const shortName = shop.name.length > 14 ? shop.name.slice(0, 14).trim() : shop.name;

  const logoInfo = resolveShopLogoInfo(shop);
  const version = encodeURIComponent(shop.updatedAt || '1');
  const icons = logoInfo
    ? [
        {
          src: `/api/public/shops/${shop.slug}/icon?v=${version}`,
          sizes: '192x192',
          type: logoInfo.mime,
          purpose: 'any maskable',
        },
        {
          src: `/api/public/shops/${shop.slug}/icon?v=${version}`,
          sizes: '512x512',
          type: logoInfo.mime,
          purpose: 'any maskable',
        },
      ]
    : [
        {
          src: '/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any maskable',
        },
        {
          src: '/icons/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ];

  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.json({
    id: `/shop/${shop.slug}`,
    name: shop.name,
    short_name: shortName,
    description: shop.tagline || `Shop online at ${shop.name}`,
    start_url: `/shop/${shop.slug}`,
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: colors.bg,
    theme_color: colors.theme,
    icons,
  });
});

app.get('/api/public/shops/:slug/qr', async (req, res) => {
  try {
    const db = loadDb();
    const slug = slugify(req.params.slug);
    const shop = db.shops.find((s) => s.slug === slug);
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    const baseUrl = req.query.baseUrl
      ? String(req.query.baseUrl).replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    const targetUrl = `${baseUrl}/shop/${shop.slug}`;
    const pngBuffer = await QRCode.toBuffer(targetUrl, {
      width: 512,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `inline; filename="${shop.slug}-qr.png"`);
    res.send(pngBuffer);
  } catch {
    res.status(500).json({ error: 'Failed to generate QR code.' });
  }
});

// ======================== AUTH ROUTES ========================

app.post('/api/auth/register', (req, res) => {
  const { ownerName, shopName, email, password, phone, address, city, slug: requestedSlug } =
    req.body || {};

  if (!ownerName?.trim() || !shopName?.trim() || !email?.trim() || !password) {
    return res
      .status(400)
      .json({ error: 'Owner name, shop name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const db = loadDb();
  if (db.sellers.some((s) => s.email === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const desiredSlug = requestedSlug ? slugify(requestedSlug) : slugify(shopName);
  const finalSlug = ensureUniqueSlug(desiredSlug || shopName);

  const now = new Date().toISOString();
  const sellerId = makeId('seller');
  const shopId = makeId('shop');

  const seller = {
    id: sellerId,
    shopId,
    ownerName: ownerName.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    createdAt: now,
  };

  const shop = {
    id: shopId,
    sellerId,
    name: shopName.trim(),
    slug: finalSlug,
    tagline: `Welcome to ${shopName.trim()} — quality products right at your fingertips.`,
    description: '',
    phone: String(phone || '').trim(),
    address: String(address || '').trim(),
    city: String(city || '').trim(),
    currency: '₹',
    logo: '',
    activeTemplate: null,
    isPublished: false,
    launchedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  db.sellers.push(seller);
  db.shops.push(shop);
  saveDb(db);

  const token = createToken({ sellerId, shopId });
  res.status(201).json({
    token,
    seller: sanitizeSeller(seller),
    shop,
    stats: getShopStats(db, shopId),
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const db = loadDb();
  const seller = db.sellers.find((s) => s.email === normalizedEmail);
  if (!seller || !verifyPassword(password, seller.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const shop = db.shops.find((s) => s.id === seller.shopId);
  const token = createToken({ sellerId: seller.id, shopId: shop.id });
  res.json({
    token,
    seller: sanitizeSeller(seller),
    shop,
    stats: getShopStats(db, shop.id),
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const db = loadDb();
  const seller = db.sellers.find((s) => s.id === req.sellerId);
  const shop = db.shops.find((s) => s.id === req.shopId);
  if (!seller || !shop) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  res.json({
    seller: sanitizeSeller(seller),
    shop,
    stats: getShopStats(db, shop.id),
  });
});

// ======================== IMAGE UPLOAD ========================

app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file.' });
    }
    if (IS_VERCEL && req.file.buffer) {
      const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      return res.status(201).json({ url: dataUrl });
    }
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

// ======================== SHOP MANAGEMENT ========================

app.put('/api/shop', requireAuth, (req, res) => {
  const db = loadDb();
  const shop = db.shops.find((s) => s.id === req.shopId);
  if (!shop) return res.status(404).json({ error: 'Shop not found.' });

  const { name, slug, tagline, description, phone, address, city, currency, logo, isPublished } =
    req.body || {};

  if (typeof name === 'string' && name.trim()) shop.name = name.trim();
  if (typeof tagline === 'string') shop.tagline = tagline.trim();
  if (typeof description === 'string') shop.description = description.trim();
  if (typeof phone === 'string') shop.phone = phone.trim();
  if (typeof address === 'string') shop.address = address.trim();
  if (typeof city === 'string') shop.city = city.trim();
  if (typeof currency === 'string' && currency.trim()) shop.currency = currency.trim().slice(0, 4);
  if (typeof logo === 'string') shop.logo = logo.trim();

  if (typeof slug === 'string' && slug.trim()) {
    const nextSlug = slugify(slug);
    const reserved = ['login', 'register', 'dashboard', 'demo', 'api', 'uploads', 'admin'];
    if (nextSlug.length < 2 || reserved.includes(nextSlug)) {
      return res.status(400).json({ error: 'Please choose a valid shop link name.' });
    }
    if (!isSlugAvailable(nextSlug, shop.id)) {
      return res.status(409).json({ error: 'This shop link is already taken.' });
    }
    shop.slug = nextSlug;
  }

  if (typeof isPublished === 'boolean') {
    if (isPublished && !shop.activeTemplate) {
      return res.status(400).json({ error: 'Please choose and enable a template first.' });
    }
    shop.isPublished = isPublished;
  }

  shop.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ shop, stats: getShopStats(db, shop.id) });
});

app.post('/api/shop/enable-template', requireAuth, (req, res) => {
  const { templateId } = req.body || {};
  if (!isValidTemplateId(templateId)) {
    return res.status(400).json({ error: 'Invalid storefront template selected.' });
  }
  const db = loadDb();
  const shop = db.shops.find((s) => s.id === req.shopId);
  if (!shop) return res.status(404).json({ error: 'Shop not found.' });

  const now = new Date().toISOString();
  shop.activeTemplate = templateId;
  shop.isPublished = true;
  if (!shop.launchedAt) shop.launchedAt = now;
  shop.updatedAt = now;
  saveDb(db);

  res.json({
    message: 'Template enabled and store launched!',
    shop,
    stats: getShopStats(db, shop.id),
  });
});

app.post('/api/shop/load-sample-data', requireAuth, (req, res) => {
  const { templateId } = req.body || {};
  const db = loadDb();
  const shop = db.shops.find((s) => s.id === req.shopId);
  if (!shop) return res.status(404).json({ error: 'Shop not found.' });

  const tpl = getTemplateById(templateId || shop.activeTemplate || 'modern-mart');
  if (!tpl) return res.status(400).json({ error: 'Template not found.' });

  const now = new Date().toISOString();
  const existingCats = db.categories.filter((c) => c.shopId === shop.id);
  const catMap = {};
  existingCats.forEach((c) => {
    catMap[c.name.toLowerCase()] = c.id;
  });

  let addedCategories = 0;
  tpl.sampleCategories.forEach((sampleCat, idx) => {
    const key = sampleCat.name.toLowerCase();
    if (!catMap[key]) {
      const cat = {
        id: makeId('cat'),
        shopId: shop.id,
        name: sampleCat.name,
        emoji: sampleCat.emoji,
        description: sampleCat.description,
        sortOrder: existingCats.length + idx + 1,
        active: true,
        createdAt: now,
      };
      db.categories.push(cat);
      catMap[key] = cat.id;
      addedCategories += 1;
    }
  });

  const existingProdNames = new Set(
    db.products.filter((p) => p.shopId === shop.id).map((p) => p.name.toLowerCase())
  );

  let addedProducts = 0;
  tpl.sampleProducts.forEach((sp) => {
    if (!existingProdNames.has(sp.name.toLowerCase())) {
      db.products.push({
        id: makeId('prod'),
        shopId: shop.id,
        categoryId: catMap[sp.category.toLowerCase()] || null,
        name: sp.name,
        price: sp.price,
        mrp: sp.mrp,
        unit: sp.unit,
        description: sp.description,
        image: sp.image,
        featured: sp.featured,
        inStock: sp.inStock,
        createdAt: now,
        updatedAt: now,
      });
      addedProducts += 1;
    }
  });

  saveDb(db);
  res.json({
    addedCategories,
    addedProducts,
    stats: getShopStats(db, shop.id),
  });
});

// ======================== CATEGORIES CRUD ========================

app.get('/api/categories', requireAuth, (req, res) => {
  const db = loadDb();
  const counts = {};
  db.products
    .filter((p) => p.shopId === req.shopId && p.categoryId)
    .forEach((p) => {
      counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    });

  const categories = db.categories
    .filter((c) => c.shopId === req.shopId)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((c) => ({ ...c, productCount: counts[c.id] || 0 }));

  res.json({ categories });
});

app.post('/api/categories', requireAuth, (req, res) => {
  const { name, emoji, description, sortOrder, active } = req.body || {};
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const db = loadDb();
  const existing = db.categories.filter((c) => c.shopId === req.shopId);
  const category = {
    id: makeId('cat'),
    shopId: req.shopId,
    name: name.trim(),
    emoji: String(emoji || '🏷️').trim().slice(0, 8),
    description: String(description || '').trim(),
    sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : existing.length + 1,
    active: active !== false,
    createdAt: new Date().toISOString(),
  };
  db.categories.push(category);
  saveDb(db);
  res.status(201).json({ category: { ...category, productCount: 0 } });
});

app.put('/api/categories/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const category = db.categories.find((c) => c.id === req.params.id && c.shopId === req.shopId);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  const { name, emoji, description, sortOrder, active } = req.body || {};
  if (typeof name === 'string' && name.trim()) category.name = name.trim();
  if (typeof emoji === 'string') category.emoji = emoji.trim().slice(0, 8) || '🏷️';
  if (typeof description === 'string') category.description = description.trim();
  if (Number.isFinite(Number(sortOrder))) category.sortOrder = Number(sortOrder);
  if (typeof active === 'boolean') category.active = active;

  saveDb(db);
  const productCount = db.products.filter(
    (p) => p.shopId === req.shopId && p.categoryId === category.id
  ).length;
  res.json({ category: { ...category, productCount } });
});

app.delete('/api/categories/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const idx = db.categories.findIndex((c) => c.id === req.params.id && c.shopId === req.shopId);
  if (idx === -1) return res.status(404).json({ error: 'Category not found.' });

  const [removed] = db.categories.splice(idx, 1);
  db.products.forEach((p) => {
    if (p.shopId === req.shopId && p.categoryId === removed.id) {
      p.categoryId = null;
    }
  });
  saveDb(db);
  res.json({ deletedId: removed.id });
});

// ======================== PRODUCTS CRUD ========================

app.get('/api/products', requireAuth, (req, res) => {
  const db = loadDb();
  const { categoryId, search } = req.query;
  let products = db.products.filter((p) => p.shopId === req.shopId);

  if (categoryId && categoryId !== 'all') {
    if (categoryId === 'uncategorized') {
      products = products.filter((p) => !p.categoryId);
    } else {
      products = products.filter((p) => p.categoryId === categoryId);
    }
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.unit || '').toLowerCase().includes(q)
    );
  }
  products.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  const catMap = Object.fromEntries(
    db.categories.filter((c) => c.shopId === req.shopId).map((c) => [c.id, c])
  );
  res.json({
    products: products.map((p) => ({
      ...p,
      categoryName: p.categoryId && catMap[p.categoryId] ? catMap[p.categoryId].name : null,
    })),
  });
});

app.post('/api/products', requireAuth, (req, res) => {
  const { name, categoryId, price, mrp, unit, description, image, featured, inStock } =
    req.body || {};
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Product name is required.' });
  }
  const numPrice = Number(price);
  if (!Number.isFinite(numPrice) || numPrice < 0) {
    return res.status(400).json({ error: 'Please enter a valid price.' });
  }
  const numMrp = mrp !== '' && mrp !== null && mrp !== undefined ? Number(mrp) : null;

  const db = loadDb();
  let validCatId = null;
  if (categoryId) {
    const exists = db.categories.some((c) => c.id === categoryId && c.shopId === req.shopId);
    if (!exists) return res.status(400).json({ error: 'Selected category does not exist.' });
    validCatId = categoryId;
  }

  const now = new Date().toISOString();
  const product = {
    id: makeId('prod'),
    shopId: req.shopId,
    categoryId: validCatId,
    name: name.trim(),
    price: numPrice,
    mrp: Number.isFinite(numMrp) && numMrp >= numPrice ? numMrp : null,
    unit: String(unit || '').trim(),
    description: String(description || '').trim(),
    image: String(image || '').trim(),
    featured: Boolean(featured),
    inStock: inStock !== false,
    createdAt: now,
    updatedAt: now,
  };
  db.products.push(product);
  saveDb(db);

  const cat = validCatId ? db.categories.find((c) => c.id === validCatId) : null;
  res.status(201).json({ product: { ...product, categoryName: cat?.name || null } });
});

app.put('/api/products/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const product = db.products.find((p) => p.id === req.params.id && p.shopId === req.shopId);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const { name, categoryId, price, mrp, unit, description, image, featured, inStock } =
    req.body || {};

  if (typeof name === 'string' && name.trim()) product.name = name.trim();
  if (categoryId !== undefined) {
    if (!categoryId) {
      product.categoryId = null;
    } else {
      const exists = db.categories.some((c) => c.id === categoryId && c.shopId === req.shopId);
      if (!exists) return res.status(400).json({ error: 'Selected category does not exist.' });
      product.categoryId = categoryId;
    }
  }
  if (price !== undefined) {
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return res.status(400).json({ error: 'Please enter a valid price.' });
    }
    product.price = numPrice;
  }
  if (mrp !== undefined) {
    if (mrp === '' || mrp === null) {
      product.mrp = null;
    } else {
      const numMrp = Number(mrp);
      product.mrp = Number.isFinite(numMrp) && numMrp >= product.price ? numMrp : null;
    }
  }
  if (typeof unit === 'string') product.unit = unit.trim();
  if (typeof description === 'string') product.description = description.trim();
  if (typeof image === 'string') product.image = image.trim();
  if (typeof featured === 'boolean') product.featured = featured;
  if (typeof inStock === 'boolean') product.inStock = inStock;
  product.updatedAt = new Date().toISOString();

  saveDb(db);
  const cat = product.categoryId ? db.categories.find((c) => c.id === product.categoryId) : null;
  res.json({ product: { ...product, categoryName: cat?.name || null } });
});

app.delete('/api/products/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id && p.shopId === req.shopId);
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' });
  const [removed] = db.products.splice(idx, 1);
  saveDb(db);
  res.json({ deletedId: removed.id });
});

// Unknown API route handler
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

export default app;
