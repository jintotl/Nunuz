# ☁️ NuNuz — Little Smiles, Big Adventures

Premium baby & toddler eCommerce built with **Next.js 15 App Router**, **Prisma + PostgreSQL**, and **Cashfree Payments**.

---

## ✨ What's included

| Area | Details |
|---|---|
| **Storefront** | Homepage, Shop (filters + pagination), Product detail, Cart, Checkout |
| **Pages** | About, Contact (form → DB), Blog (list + detail), Track Order, 404 |
| **Payments** | Cashfree hosted checkout · UPI, Cards, Net Banking, Wallets · COD |
| **Post-payment** | Server-side verification, webhook handler, retry failed payment |
| **Refunds** | Full & partial refunds via Cashfree API from admin or API |
| **Admin dashboard** | Analytics, Orders (search + filter), Products (add), Coupons (create/delete) |
| **SEO** | Metadata, OpenGraph, JSON-LD, sitemap.xml, robots.txt, ISR |
| **DB** | Prisma schema · Orders, Payments, Refunds, Webhooks, Products, Blog, Coupons |
| **Security** | Webhook signature verification, timing-safe admin key comparison, server-only secrets |

---

## 🚀 Quick start

### 1. Clone & install

```bash
git clone <your-repo-url>
cd nunuz
npm install
```

### 2. Set up your environment

```bash
cp .env.example .env
# Then open .env and fill in the values (see below)
```

### 3. Start a free PostgreSQL database

**Option A – Docker (local, free, one command):**

```bash
docker compose up -d
# DATABASE_URL in .env is already set for this ↑
```

**Option B – Neon.tech (free cloud Postgres, no Docker needed):**
1. Sign up at https://neon.tech (free tier available)
2. Create a new project
3. Copy the connection string and paste it as `DATABASE_URL` in `.env`

### 4. Push the schema and seed data

```bash
npm run db:push   # creates all tables
npm run db:seed   # adds 5 categories, 24 products, 4 blog posts, 2 coupons
```

### 5. Run the dev server

```bash
npm run dev
# → http://localhost:3000
```

### 6. Access the admin dashboard

```
http://localhost:3000/admin
```

Log in with the value of `ADMIN_API_KEY` from your `.env` file.

---

## ⚙️ Environment variables

Open `.env` and fill in:

```env
# ── Database ──────────────────────────────────────────────────
DATABASE_URL="postgresql://nunuz:nunuz_dev_password@localhost:5432/nunuz"
# (or your Neon / Railway / Supabase connection string)

# ── Cashfree Payments ─────────────────────────────────────────
# Get from: https://merchant.cashfree.com → Developers → API Keys
CASHFREE_ENV="sandbox"                 # "sandbox" for testing, "production" for live
CASHFREE_CLIENT_ID="your_client_id"
CASHFREE_CLIENT_SECRET="your_client_secret"
NEXT_PUBLIC_CASHFREE_ENV="sandbox"     # must match CASHFREE_ENV

# ── App ───────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# ── Admin ─────────────────────────────────────────────────────
# A long, random string — this is the admin password.
# Generate one: openssl rand -base64 32
ADMIN_API_KEY="change-me-to-a-long-random-secret"
```

---

## 💳 Cashfree setup (sandbox testing)

1. Sign up at https://merchant.cashfree.com
2. Switch to **Sandbox** mode in the dashboard
3. Copy your **Client ID** and **Client Secret** from Developers → API Keys
4. Set them in `.env` as `CASHFREE_CLIENT_ID` and `CASHFREE_CLIENT_SECRET`
5. Use Cashfree's [test cards and UPI IDs](https://docs.cashfree.com/docs/test-data) to place test orders
6. When going live, set `CASHFREE_ENV=production` and swap to your production keys

**Webhook (optional for local dev, required in production):**
- In production, register `https://yourdomain.com/api/webhooks/cashfree` in Cashfree dashboard → Developers → Webhooks
- The webhook handler verifies the signature on every delivery before processing

---

## 🗂️ Project structure

```
src/
├── app/
│   ├── page.tsx              ← Homepage
│   ├── shop/                 ← Shop with age/gender/category filters
│   ├── product/[slug]/       ← Product detail + add to cart
│   ├── cart/                 ← Cart view
│   ├── checkout/             ← Checkout form (COD + Cashfree)
│   ├── order/[orderId]/      ← Order confirmation + status (Cashfree return URL)
│   ├── track/                ← Customer order tracking (no login needed)
│   ├── blog/                 ← Blog list + post detail
│   ├── about/                ← About page
│   ├── contact/              ← Contact form
│   ├── admin/                ← Admin dashboard (protected)
│   │   ├── login/            ← Admin login
│   │   ├── orders/           ← Order management + refunds
│   │   ├── products/         ← Product management
│   │   └── coupons/          ← Coupon management
│   └── api/
│       ├── checkout/         ← Creates order + Cashfree payment session
│       ├── track/            ← Public order tracking endpoint
│       ├── coupon-check/     ← Validates coupon before checkout submit
│       ├── contact/          ← Saves contact form messages
│       ├── webhooks/cashfree/← Verified webhook handler
│       ├── orders/[id]/
│       │   ├── status/       ← Live payment status (reconciles with Cashfree)
│       │   └── refund/       ← Refund endpoint (ADMIN_API_KEY required)
│       └── admin/
│           ├── login/        ← Sets admin_token cookie
│           ├── logout/       ← Clears cookie
│           ├── analytics/    ← Dashboard stats
│           ├── orders/       ← Order list + admin refund
│           ├── products/     ← Create products
│           └── coupons/      ← Create / delete coupons
├── components/               ← Shared UI components
├── lib/
│   ├── cashfree.ts           ← Server-only Cashfree SDK wrapper
│   ├── orders.ts             ← Order number generation + payment reconciliation
│   ├── prisma.ts             ← Singleton Prisma client
│   ├── utils.ts              ← formatINR, discountPercent, AGE_GROUPS, cn
│   └── admin-auth.ts         ← Admin cookie/bearer guard
├── store/cart.ts             ← Zustand cart (persisted to localStorage)
└── types/index.ts            ← Shared TypeScript types
prisma/
├── schema.prisma             ← Full DB schema
└── seed.ts                   ← 24 products, blog posts, coupons
```

---

## 🧪 Test coupons (seeded)

| Code | Discount | Min order |
|---|---|---|
| `WELCOME10` | 10% off | ₹499 |
| `GIFT15` | 15% off | ₹1,999 |

---

## 🔒 Security notes

- All payment amounts are **re-priced server-side** from the database — client prices are never trusted
- Cashfree **webhook signatures are verified** before any database writes
- A **SHA-256 idempotency hash** prevents duplicate webhook processing
- Admin routes are protected by a **timing-safe comparison** of the `ADMIN_API_KEY`
- Cashfree API credentials are **server-only** — they never reach the browser
- Stock is decremented **inside a DB transaction** to prevent overselling

---

## 📦 Available scripts

```bash
npm run dev          # Development server
npm run build        # Production build (runs prisma generate first)
npm run start        # Start production server
npm run db:push      # Push Prisma schema to database
npm run db:seed      # Seed with sample data
npm run db:studio    # Open Prisma Studio (visual DB browser)
npm run lint         # ESLint
```

---

## 🌐 Deploying to production

**Recommended: Vercel + Neon**

1. Push code to GitHub
2. Import repo in [Vercel](https://vercel.com)
3. Add all `.env` variables in Vercel → Settings → Environment Variables
4. Set `CASHFREE_ENV=production` and `NEXT_PUBLIC_CASHFREE_ENV=production`
5. Run `npm run db:push` against your production DB (or via Prisma Migrate)
6. Register your Vercel URL as the Cashfree webhook endpoint

**Other options:** Railway, Render, Fly.io — all support Node.js + PostgreSQL.

---

Built with 💛 for tiny humans — and their exhausted, wonderful parents.
