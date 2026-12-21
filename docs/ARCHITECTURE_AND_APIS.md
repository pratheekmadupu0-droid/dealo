# Dealo Architecture, API Reference, Admin & Merchant Guide

## 1. Authoritative Data Stores
- **PostgreSQL (`DATABASE_URL`, Prisma ORM)**: Authoritative source of truth for products, variants, identifiers, offers, TruePrice fees, price history, affiliate programs/campaigns/links, outbound clicks, commissions, payouts, users/preferences, merchants, local store locations, Dealo Connect deal requests/quotations/negotiations, merchant billing/campaigns, and admin audit logs.
- **Firebase**:
  - **Authentication**: Google Sign-In for customers, merchants (`/business`), and owner-only admin (`/admin/login`).
  - **Cloud Firestore & Storage**: Customer wishlists, alerts, FCM tokens, and avatar uploads protected by `firestore.rules` and `storage.rules`.

---

## 2. Core Public & Service API Endpoints

| Route | Methods | Purpose | Auth |
|---|---|---|---|
| `/api/health` | `GET` | PostgreSQL connectivity (`SELECT 1`), catalog counts, Firebase Admin readiness | Public |
| `/api/search/suggest` | `GET` | Universal search & Amazon/Flipkart URL identifier parser | Public |
| `/api/out/[offerId]` | `GET` | SSRF-checked outbound affiliate redirect & `OutboundClick` logger | Public |
| `/api/assistant` | `POST` | Catalog-grounded Dealo AI recommendation endpoint | Public (Rate-limited) |
| `/api/connect/requests` | `GET`, `POST`, `PATCH` | Dealo Connect reverse marketplace requests, acceptance, & negotiations | Public read / Optional customer auth |
| `/api/local/stores` | `GET` | City & PIN code verified local store discovery (Hyderabad+) | Public |
| `/api/lens/search` | `POST` | Dealo Lens in-memory image analysis & embedding similarity matching | Public (Rate-limited) |
| `/api/contact` | `POST` | Contact form persistence in PostgreSQL | Public (Rate-limited) |
| `/api/business` | `GET`, `POST` | Dealo Business merchant registration, quotes (approved only), campaigns | Firebase ID Token (`Bearer`) |
| `/api/cron/sync` | `POST` | Expired-offer cleanup & exponential backoff job retries | `CRON_SECRET` or Admin |

---

## 3. Owner-Only Admin Endpoints (`/api/admin/**`)
Protected by server-side `gateAdminApi(request)` (rate limit + CSRF check + `verifySessionCookie(cookie, true)` + `email_verified === true` + exact `ADMIN_EMAIL` & `ADMIN_UID` match; fails closed when unconfigured):
- `/api/admin/session` (`GET`, `POST`, `DELETE`)
- `/api/admin/products` (`GET`, `POST`, `PATCH`, `DELETE`)
- `/api/admin/categories` (`GET`, `POST`)
- `/api/admin/retailers` (`GET`, `POST`, `PATCH`)
- `/api/admin/merchants` (`GET`, `POST`) — Merchant approval/suspension, Deal Request moderation, CPC campaign approval
- `/api/admin/affiliates` (`GET`, `POST`)
- `/api/admin/feeds` (`GET`, `POST`)
- `/api/admin/offers` (`GET`, `PATCH`)
- `/api/admin/content` (`GET`, `POST`)
- `/api/admin/seo` (`GET`, `POST`)
- `/api/admin/settings` (`GET`, `POST`)
- `/api/admin/users` (`GET`, `POST`)

---

## 4. Admin Setup (`pratheekmadupu2006`)
1. Add Firebase Admin SDK service account fields (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) in `.env.local`.
2. Set `ADMIN_EMAIL` to your exact confirmed owner email address and `ADMIN_UID` to your Firebase Authentication UID.
3. Visit `/admin/login` and sign in with Google.

## 5. Merchant Integration (`/business`)
1. Merchants sign in at `/business` and submit business details + store location (City, PIN, GSTIN optional).
2. Admin reviews and approves the merchant in `/admin/merchants`.
3. Once `APPROVED`, merchants can submit binding quotations on open Dealo Connect requests and propose CPC/CPA campaigns.
4. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the server to enable Razorpay billing integration.
