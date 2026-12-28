import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';
import { getTemplateById } from './templates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_DIR = IS_VERCEL ? '/tmp/shoplaunch' : path.join(__dirname, 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

export function makeId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function createInitialDb() {
  const now = new Date().toISOString();
  const sellerId = 'seller_demo01';
  const shopId = 'shop_demo01';
  const tpl = getTemplateById('modern-mart');

  const categories = tpl.sampleCategories.map((cat, idx) => ({
    id: `cat_demo0${idx + 1}`,
    shopId,
    name: cat.name,
    emoji: cat.emoji,
    description: cat.description,
    sortOrder: idx + 1,
    active: true,
    createdAt: now,
  }));

  const categoryIdByName = Object.fromEntries(categories.map((c) => [c.name, c.id]));

  const products = tpl.sampleProducts.map((p, idx) => ({
    id: `prod_demo0${idx + 1}`,
    shopId,
    categoryId: categoryIdByName[p.category] || null,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    unit: p.unit,
    description: p.description,
    image: p.image,
    featured: p.featured,
    inStock: p.inStock,
    createdAt: now,
    updatedAt: now,
  }));

  return {
    sellers: [
      {
        id: sellerId,
        shopId,
        ownerName: 'Rahul Sharma',
        email: 'demo@shoplaunch.in',
        passwordHash: hashPassword('demo1234'),
        createdAt: now,
      },
    ],
    shops: [
      {
        id: shopId,
        sellerId,
        name: 'Sharma Supermart',
        slug: 'sharma-supermart',
        tagline: 'Fresh groceries, dairy & daily essentials delivered straight from our shop.',
        description:
          'Trusted neighbourhood store serving farm-fresh produce, bakery goods, staples, and snacks with honest pricing.',
        phone: '9876543210',
        address: 'Shop 12, MG Road Market',
        city: 'Pune',
        currency: '₹',
        activeTemplate: 'modern-mart',
        isPublished: true,
        launchedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ],
    categories,
    products,
  };
}

let dbCache = null;

export function loadDb() {
  fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    dbCache = createInitialDb();
    saveDb(dbCache);
    return dbCache;
  }
  if (!dbCache) {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    dbCache = JSON.parse(raw);
    dbCache.sellers = dbCache.sellers || [];
    dbCache.shops = dbCache.shops || [];
    dbCache.categories = dbCache.categories || [];
    dbCache.products = dbCache.products || [];
  }
  return dbCache;
}

export function saveDb(data = dbCache) {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  dbCache = data;
}

export function isSlugAvailable(slug, excludeShopId = null) {
  const db = loadDb();
  const normalized = slugify(slug);
  if (!normalized || normalized.length < 2) return false;
  return !db.shops.some((s) => s.slug === normalized && s.id !== excludeShopId);
}

export function ensureUniqueSlug(desiredText, excludeShopId = null) {
  const base = slugify(desiredText) || `shop-${crypto.randomBytes(3).toString('hex')}`;
  if (isSlugAvailable(base, excludeShopId)) return base;
  let counter = 2;
  while (counter < 1000) {
    const candidate = `${base}-${counter}`;
    if (isSlugAvailable(candidate, excludeShopId)) return candidate;
    counter += 1;
  }
  return `${base}-${crypto.randomBytes(3).toString('hex')}`;
}

export function sanitizeSeller(seller) {
  if (!seller) return null;
  const { passwordHash, ...safe } = seller;
  return safe;
}
