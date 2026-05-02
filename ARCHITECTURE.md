# E-commerce Platform — Architecture & Implementation Guide

> **Note (2026):** The repository is a **single Next.js app** (API Route Handlers + Mongoose). The Express service described below has been **merged into** `src/app/api/v1/`. See `README.md` for current setup.

**Stack:** Next.js 14 (App Router) · Node.js + Express · MongoDB + Mongoose · Redis (optional) · Stripe · Cloudinary · Nodemailer
**Scope (v1):** Core shop · Admin panel · Seller/vendor system

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENTS (Browsers)                         │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ HTTPS
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Next.js 14 (App Router)  —  Frontend (SSR/ISR/CSR hybrid)          │
│  • Public storefront (SSR + ISR for product pages, SEO)             │
│  • Customer account, cart, checkout (CSR + React Query)             │
│  • Admin panel (CSR, role-protected)                                │
│  • Seller dashboard (CSR, role-protected)                           │
│  • State: Redux Toolkit (auth, cart) · Server cache: React Query    │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ REST /api/v1/*
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Node.js + Express API  (stateless, horizontally scalable)          │
│  • Routes → Controllers → Services → Models                         │
│  • Middlewares: auth (JWT), RBAC, validate (Zod), rate limit,       │
│    helmet, mongo-sanitize, hpp, CORS, compression                   │
│  • Stripe webhook (raw body, signature verified)                    │
└─────┬──────────────────┬─────────────────┬────────────────┬─────────┘
      │                  │                 │                │
      ▼                  ▼                 ▼                ▼
┌──────────┐      ┌────────────┐    ┌──────────┐     ┌────────────┐
│ MongoDB  │      │ Cloudinary │    │  Stripe  │     │  SMTP /    │
│ (replica │      │ (images)   │    │ (payments│     │  Nodemailer│
│  set for │      └────────────┘    │ + webhk) │     └────────────┘
│  txns)   │                        └──────────┘
└──────────┘
```

### Key principles
- **Stateless API** behind a load balancer; sessions live in JWTs + httpOnly refresh cookie.
- **MongoDB replica set** required (transactions used for order placement / stock decrement).
- **Webhook isolation:** Stripe webhook is mounted with `express.raw()` *before* `express.json()`.
- **Public vs private:** Storefront pages are public/SSR; checkout, account, admin, seller routes are CSR + JWT-protected.
- **Image pipeline:** browser uploads to backend → backend streams to Cloudinary → only `{ url, publicId }` stored in Mongo.

---

## 2. Folder Structure

```
ecommerce-starter/
├── README.md
├── ARCHITECTURE.md
│
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js              # bootstrap
│       ├── app.js                 # express app + middleware chain
│       ├── config/db.js
│       ├── models/                # Mongoose schemas
│       │   ├── User.js
│       │   ├── Seller.js
│       │   ├── Category.js
│       │   ├── Product.js
│       │   ├── Cart.js
│       │   ├── Order.js
│       │   ├── Review.js
│       │   ├── PromoCode.js
│       │   └── Banner.js
│       ├── controllers/           # request handlers
│       │   ├── auth.controller.js
│       │   ├── product.controller.js
│       │   ├── cart.controller.js
│       │   ├── order.controller.js
│       │   ├── payment.controller.js
│       │   ├── admin.controller.js
│       │   └── seller.controller.js
│       ├── routes/                # route definitions
│       │   ├── index.js
│       │   ├── auth.routes.js
│       │   ├── product.routes.js
│       │   ├── cart.routes.js
│       │   ├── order.routes.js
│       │   ├── admin.routes.js
│       │   └── seller.routes.js
│       ├── middlewares/
│       │   ├── auth.js            # authenticate + authorize(...roles)
│       │   ├── validate.js        # Zod adapter
│       │   └── error.js           # 404 + global handler
│       ├── services/              # external integrations / domain logic
│       │   ├── stripe.service.js
│       │   ├── email.service.js
│       │   └── cloudinary.service.js
│       ├── validators/            # Zod schemas
│       ├── utils/                 # ApiError, asyncHandler, tokens, logger
│       └── jobs/                  # cron / queues (optional)
│
└── frontend/
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── .env.local.example
    └── src/
        ├── app/                   # App Router
        │   ├── layout.tsx
        │   ├── providers.tsx      # Redux + React Query
        │   ├── page.tsx           # home
        │   ├── products/
        │   │   ├── page.tsx       # listing
        │   │   └── [slug]/page.tsx
        │   ├── cart/page.tsx
        │   ├── checkout/page.tsx
        │   ├── login/page.tsx
        │   ├── register/page.tsx
        │   ├── account/orders/page.tsx
        │   ├── admin/page.tsx
        │   └── seller/page.tsx
        ├── components/            # shared UI
        ├── lib/
        │   ├── api.ts             # axios + refresh interceptor
        │   └── queryClient.ts
        ├── store/                 # Redux Toolkit
        │   ├── index.ts
        │   ├── authSlice.ts
        │   └── cartSlice.ts
        ├── hooks/
        ├── types/
        └── styles/globals.css
```

---

## 3. Database Models (summary)

| Model      | Key fields                                                                                       | Notes |
|------------|--------------------------------------------------------------------------------------------------|-------|
| **User**   | name, email (unique), password (bcrypt, select:false), googleId, role[customer/seller/admin], isVerified, isBanned, deletedAt, addresses[], wishlist[Product], refreshTokens[] | Soft-delete via `deletedAt`. Refresh tokens stored to support rotation/revocation. |
| **Seller** | user (ref User, unique), storeName, slug, status[pending/approved/rejected/suspended], payout{}, earnings{} | One seller per user. |
| **Category** | name, slug (unique), parent (ref Category, nullable) | Self-referential tree. |
| **Product** | title, slug, images[{url,publicId}], price, compareAtPrice, stock, sku, category, seller, attributes (Map), ratingAvg, ratingCount, status | Text index on title+description; compound index on (price, ratingAvg). |
| **Cart**   | user OR guestId, items[{product,quantity,price-snapshot}], promoCode | Guest cart keyed by `x-guest-id` cookie/header. |
| **Order**  | orderNumber, user/email, items[snapshot incl. seller], shippingAddress, subtotal/discount/shipping/tax/total, paymentMethod[stripe/paypal/cod], paymentStatus, status, trackingNumber, stripePaymentIntentId | Items capture seller per line for marketplace payouts. |
| **Review** | product, user, rating(1-5), comment | Compound unique (product,user) → one review per product per user. |
| **PromoCode** | code (unique upper), type[percent/fixed], value, minSubtotal, maxRedemptions, usedCount, startsAt, expiresAt, active | |
| **Banner** | title, image, link, position, active | Admin CMS for homepage. |

---

## 4. API Routes (REST, prefixed `/api/v1`)

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Create account, send verification email |
| POST | `/auth/login` | public | Email/password → access token (body) + refresh cookie |
| POST | `/auth/refresh` | cookie | Rotate refresh + return new access |
| POST | `/auth/logout` | cookie | Revoke refresh token |
| GET  | `/auth/me` | bearer | Current user |
| GET  | `/auth/google` | public | OAuth start |
| GET  | `/auth/google/callback` | public | OAuth callback → tokens |

### Products
| Method | Path | Auth | Description |
|---|---|---|---|
| GET   | `/products` | public | List with `q, category, minPrice, maxPrice, minRating, sort, page, limit` |
| GET   | `/products/:slug` | public | Detail |
| POST  | `/products` | seller/admin | Create |
| PATCH | `/products/:id` | seller(own)/admin | Update |
| DELETE| `/products/:id` | seller(own)/admin | Soft delete (status=archived) |

### Cart (works for guests via `x-guest-id` header)
| Method | Path | Description |
|---|---|---|
| GET    | `/cart` | Get cart |
| POST   | `/cart/items` | Add `{productId, quantity}` |
| PATCH  | `/cart/items/:productId` | Update quantity |
| DELETE | `/cart/items/:productId` | Remove |

### Orders
| Method | Path | Auth | Description |
|---|---|---|---|
| POST   | `/orders` | optional | Place order (guest or user). Returns `clientSecret` if Stripe. |
| GET    | `/orders/me` | bearer | Customer's own orders |
| GET    | `/orders/:id` | bearer | Order detail (owner/seller-of-item/admin) |
| PATCH  | `/orders/:id/status` | seller/admin | Update status + tracking |

### Payments
| Method | Path | Notes |
|---|---|---|
| POST | `/payments/webhook` | Stripe webhook, raw body, signature verified |

### Admin (all require role=admin)
| Method | Path | Description |
|---|---|---|
| GET    | `/admin/users` | List users |
| POST   | `/admin/users/:id/ban` | Ban user |
| DELETE | `/admin/users/:id` | Soft delete |
| GET    | `/admin/stats` | Dashboard counts + revenue |

### Seller
| Method | Path | Description |
|---|---|---|
| POST | `/sellers/register` | Authenticated user becomes a seller (pending approval) |
| GET  | `/sellers/orders` | Orders containing this seller's items |
| GET  | `/sellers/earnings` | Totals |

---

## 5. Auth Flow (JWT access + refresh)

1. **Login** → server returns `accessToken` (15 min, in JSON body, kept in memory/Redux) and sets `refreshToken` (7 d) as **httpOnly, Secure, SameSite=Lax cookie**.
2. **API calls** send `Authorization: Bearer <accessToken>`.
3. On `401`, axios interceptor calls `/auth/refresh`. Server verifies the refresh cookie, **rotates** it (removes old, issues new), and returns a new access token.
4. **Logout** removes the specific refresh token from `user.refreshTokens` and clears the cookie.
5. **Why a refresh-token array?** Supports multi-device sessions and selective revocation (e.g. "log out other sessions").

> **Don't store JWTs in `localStorage`.** XSS would exfiltrate them. Access token in memory + refresh in httpOnly cookie is the safer pattern.

---

## 6. Order Placement (transactional)

```
POST /orders
  ├─ load cart (by user or guestId)
  ├─ start mongoose session + txn
  │    ├─ for each item: lock product, check stock, decrement stock
  │    ├─ resolve promo code, compute subtotal/discount/shipping/tax/total
  │    ├─ create Order doc
  │    ├─ increment promo.usedCount
  │    └─ delete cart
  ├─ if Stripe → create PaymentIntent, store id, return clientSecret
  ├─ send order confirmation email
  └─ return { order, clientSecret? }
```

Stripe webhook later flips `paymentStatus` to `paid` and `status` to `confirmed`.

---

## 7. Best Practices & Tooling

### Security
- `helmet`, strict CORS (`origin: CLIENT_URL`, `credentials: true`), `express-rate-limit`, `express-mongo-sanitize`, `hpp`.
- Validate **every** body/query/params with **Zod** before they touch controllers.
- Bcrypt cost ≥ 12. Never log secrets. Refresh tokens only in httpOnly cookies.
- Stripe webhook: verify signature, mount with raw body parser **before** JSON parser.
- RBAC via `authorize('admin', 'seller')` middleware. Seller endpoints additionally scope queries to `seller: req.seller._id`.

### Performance & scalability
- **Mongo indexes**: text index on product title/description; compound on `(price, ratingAvg)`; single-field on `category`, `seller`, `slug`, `status`, `user`, `email`.
- **Pagination** everywhere (`page`, `limit`); never return unbounded lists.
- **Caching**: React Query on the client; Redis for hot keys (e.g. category tree, homepage banners) when scale demands.
- **CDN**: serve product images directly from Cloudinary; Next.js `<Image>` for storefront.
- **ISR** product pages: `revalidate: 60` for SEO without overloading the API.
- Stateless API → run N replicas behind ALB/Nginx. Store sessions in JWT, not memory.
- **Queue** (BullMQ + Redis) for emails, image processing, and seller payout calculations once volume grows.

### Observability
- `winston` JSON logs → ship to CloudWatch / Datadog.
- Add `morgan` in dev only; structured request logs in prod.
- Health endpoint `/health` for load balancer.
- Sentry for error tracking on both backend and Next.js.

### Code quality
- ESLint + Prettier, Husky + lint-staged.
- Vitest/Jest for unit tests on services + utils; Supertest for route integration tests.
- Conventional Commits + GitHub Actions CI (lint, test, build).

### Deployment
- **Backend**: Docker → ECS/Fargate, Render, Railway, or Fly.io. Mongo Atlas (replica set required for transactions).
- **Frontend**: Vercel (Next.js native) or self-hosted Node.
- **Secrets**: AWS Secrets Manager / Vercel env vars; never commit `.env`.
- **CDN**: Cloudfront or Vercel edge for static assets.

---

## 8. Roadmap to the bonus features

| Feature | Approach |
|---|---|
| Push notifications | Web Push (VAPID) + a `PushSubscription` model; send via service-worker on order events. |
| Email marketing | Separate from transactional flow — use Mailchimp/Resend lists, never reuse the transactional sender. |
| Loyalty (points) | `User.points` + immutable `LoyaltyLedger` collection; award on `paymentStatus=paid`. |
| Referral system | `User.referralCode` (short hash) + `User.referredBy`; reward both on first paid order. |
| Multi-language (i18n) | `next-intl` for the storefront; store translatable fields as `{ en: "…", fr: "…" }` on Product/Category. |

---

## 9. What's in the starter zip

- Working Express app skeleton with all models, controllers, routes, middlewares, services and validators listed above.
- Working Next.js App Router pages for: home, product list, product detail, cart, checkout, login, account/orders, admin dashboard, seller dashboard.
- Redux Toolkit slices for auth + cart, React Query provider, axios with refresh-token interceptor.
- `.env.example` files for both apps.
- Tailwind preconfigured.

Run instructions are in `README.md`.
