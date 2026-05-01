# E-commerce Starter — Next.js + Express + MongoDB

This is a reference implementation. See `ARCHITECTURE.md` for the full design doc.

## Quick start

### Backend
```
cd backend
cp .env.example .env   # fill values
npm install
npm run dev            # http://localhost:5000
```

### Frontend
```
cd frontend
cp .env.local.example .env.local
npm install
npm run dev            # http://localhost:3000
```

## What's included
- JWT auth (access + refresh, rotation, httpOnly cookie for refresh)
- Role-based access (customer / seller / admin)
- Products with text search + price/category/rating filters
- Cart (user + guest via `x-guest-id` header)
- Orders with MongoDB transaction for stock decrement
- Stripe payment intents + webhook
- Admin & seller dashboards
- Cloudinary image upload service
- Nodemailer for verification + order confirmation
- Zod validation, helmet, rate limit, mongo-sanitize, hpp, CORS

## What's intentionally stubbed
- Google OAuth wiring (passport strategy left commented)
- Email verification token storage/expiry (sketch only)
- PayPal flow
- Push notifications, i18n, loyalty, referrals (bonus features)
