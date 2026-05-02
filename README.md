# E-commerce — Next.js (App Router) + MongoDB

Full-stack marketplace in a **single Next.js 15** project: React UI, REST-style **Route Handlers** under `/api/v1`, and **Mongoose** models. Authentication uses **JWT access tokens** (Bearer) plus an **HTTP-only refresh cookie** with rotation.

## Prerequisites

- Node.js 20+
- MongoDB 6+ (local or Atlas)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   ```bash
   cp .env.example .env
   ```

   Fill at least:

   - `MONGO_URI` — Mongo connection string
   - `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — long random strings
   - `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000` (used in emails and OAuth redirects)

   Optional:

   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — “Continue with Google” on `/login`
   - `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` — card payments + `/api/v1/payments/webhook`
   - SMTP variables + `EMAIL_FROM` — verification and order emails

3. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Production**

   ```bash
   npm run build
   npm start
   ```

## Project layout

| Path | Purpose |
|------|--------|
| `src/app/` | App Router pages (shop, auth, checkout, admin, seller, OAuth callback) |
| `src/app/api/v1/` | API route handlers (products, cart, orders, auth, admin, sellers, …) |
| `src/lib/db/` | Mongo connection helper + Mongoose models |
| `src/lib/server/` | Shared server utilities (auth, JWT, cookies, Stripe, email) |
| `src/components/`, `src/store/` | UI and Redux client state |

## Features (summary)

- **Users:** register, login, profile (`PATCH /users/me`), addresses & payment info, wishlist, order history, reviews
- **Email verification:** token stored on user; verify via `/verify-email` or `POST /api/v1/auth/verify-email`
- **Google OAuth:** `/api/v1/auth/google` → callback sets refresh cookie → `/oauth/complete` exchanges refresh for access token
- **Roles:** `customer`, `seller`, `admin` (JWT payload + middleware on routes)
- **Catalog:** categories, product CRUD, text search + filters, stock
- **Cart:** user or guest (`x-guest-id` + `localStorage` on the client)
- **Checkout:** guest or authenticated; promo codes; Stripe / PayPal (pending) / COD
- **Orders:** transactional stock decrement; Stripe webhook updates payment status; status emails when SMTP is set
- **Seller:** register store (pending until **admin** sets status to `approved`), orders containing their line items, earnings stub
- **Admin:** users (list, ban, soft delete), sellers (list, status), categories, banners, promos, orders list, dashboard stats

## API base URL

The browser client uses **`/api/v1`** (same origin). Server-side fetches can use `NEXT_PUBLIC_APP_URL` + `/api/v1`.

## Security notes

- Zod validation on mutating routes; role checks on admin/seller handlers
- JWT secrets and Stripe keys only in server env (never `NEXT_PUBLIC_*` except app URL)
- Security headers configured in `next.config.ts`
- Refresh token rotation on `/auth/refresh`; logout clears cookie and revokes stored refresh

## Bootstrap an admin user

There is no public “promote to admin” endpoint. After your first registration, set the role in MongoDB:

```js
db.users.updateOne({ email: 'you@example.com' }, { $set: { role: 'admin' } })
```

Then sign in again (or call `/api/v1/auth/refresh` after updating) so a new JWT includes `admin`.

## Extending

- Add **PayPal** capture in `POST /api/v1/orders` or a dedicated payments route
- Wire **Cloudinary** (or UploadThing) for product images in product create/patch
- Replace in-memory concerns with **Redis** for rate limiting or sessions if you scale horizontally
