# ShopLaunch — Multi-Seller Shop Website Builder

Fresh standalone project (not merged with any existing folder).

## What's Included
1. **Seller Register & Login** (`/register`, `/login`)
   - Register with Shop Name → auto-generates live custom URL `/shop/<slug>` with real-time availability check.
   - Secure `scrypt` password hashing + HS256 JWT sessions.
2. **3 Ready-Made Storefront Webapp Demos** (`/dashboard/templates` & `/demo/:id`)
   - **FreshCart Mart** (Grocery / Kirana / General Store — light emerald)
   - **Velvet Atelier** (Fashion / Boutique / Jewellery — warm ivory editorial serif)
   - **VoltGrid Gear** (Electronics / Gadgets — dark obsidian cyan)
   - Interactive live preview with Desktop / Mobile switcher + toggle between Sample Data & Seller's Own Products.
   - One-click **Enable & Launch** immediately publishes your storefront.
3. **Shareable Link & QR Code Hub** (`/dashboard`, `/dashboard/share`)
   - Copy live link, open storefront, share on WhatsApp.
   - Live scannable QR code, **Download QR (PNG)**, and **Download Printable Counter Standee Poster (PNG)**.
4. **Categories & Products Management** (`/dashboard/categories`, `/dashboard/products`)
   - Full CRUD for categories (name, emoji icon, description, display order, visibility toggle).
   - Full CRUD for products (name, category, price, MRP discount %, unit/size, photo upload OR image URL, featured, in-stock toggle).
   - One-click **Load Sample Products** button to test quickly.
5. **Live Customer Storefront** (`/shop/:slug`)
   - Search, category filters, product detail modal, shopping cart, and WhatsApp Order checkout.

## Demo Account (Pre-seeded)
- **Email:** `demo@shoplaunch.in`
- **Password:** `demo1234`
- **Live Shop URL:** `/shop/sharma-supermart`

## Run Locally

### Development Mode (API + Vite with hot reload)
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:4100

### Production Mode (Single Server)
```bash
npm run build
npm start
```
- App + API: http://localhost:4100
