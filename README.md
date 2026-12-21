# Dealo — India's Intelligent Shopping Companion

**Shop smarter. Save bigger.**

Dealo is a production-oriented e-commerce price comparison, specification matching, price history tracking, and modular affiliate platform built with Next.js App Router, TypeScript, Tailwind CSS, standalone PostgreSQL (Prisma ORM), and Firebase.

---

## Architecture Overview

- **Authoritative Catalog & Operations Database (PostgreSQL + Prisma)**: Stores products, exact variants (GTIN/EAN/UPC/ASIN/FSN/MPN), brands, categories, authorized retailers, verified offers, price history, affiliate programs/campaigns/links, outbound clicks, affiliate transactions, commission payouts, import jobs, buying guides, SEO metadata, website settings, and admin audit logs. Never connected directly to the browser.
- **Identity & Customer Services (Firebase)**:
  - **Firebase Authentication**: Google Sign-In for customers and owner-only admin access.
  - **Cloud Firestore**: Customer profiles, wishlists, price alerts, and push notification tokens under strict owner-only `firestore.rules`.
  - **Firebase Cloud Storage**: Customer profile avatars and authorized media under `storage.rules`.
  - **Firebase Cloud Messaging & Analytics**: Optional price drop push notifications and consent-gated analytics.
- **Owner-Only Admin Portal (`/admin`)**: Restricted exclusively to the Firebase account configured via server-only `ADMIN_EMAIL` and `ADMIN_UID` (for `pratheekmadupu2006`). Fails closed whenever either variable is missing or unverified.

---

## 1. Windows Local Installation

### Prerequisites
1. **Node.js 20.9+** (tested on Node v22.23.2)
2. **PostgreSQL 16+** for Windows ([postgresql.org/download/windows](https://www.postgresql.org/download/windows/))
3. A Firebase project with Google Sign-In, Firestore, and Storage enabled.

### Install Dependencies
```powershell
npm install
```

### Configure Environment
Copy `.env.example` to `.env.local` and fill in your credentials:
```powershell
Copy-Item .env.example .env.local
```

Important server-only variables:
- `DATABASE_URL`: Least-privilege PostgreSQL connection string.
- `ADMIN_EMAIL`: Complete confirmed email address belonging to `pratheekmadupu2006`.
- `ADMIN_UID`: Verified Firebase Auth UID for that owner account.
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`: Firebase Admin SDK service account credentials.

---

## 2. PostgreSQL Setup, Migrations & Demonstration Seed

Create a dedicated least-privilege PostgreSQL user and database in `psql`:
```sql
CREATE USER dealo_app WITH PASSWORD 'YOUR_STRONG_PASSWORD';
CREATE DATABASE dealo OWNER dealo_app;
\c dealo
GRANT ALL PRIVILEGES ON SCHEMA public TO dealo_app;
```

Generate Prisma Client, deploy the SQL migration, and run the **clearly labeled demonstration seed script**:
```powershell
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

### Backups & Restores (Windows PowerShell)
```powershell
$env:DATABASE_URL = "postgresql://dealo_app:YOUR_PASSWORD@localhost:5432/dealo"
.\scripts\backup-db.ps1
.\scripts\restore-db.ps1 -BackupFile .\backups\dealo_pg_YYYYMMDD_HHMMSS.dump
```

---

## 3. Firebase Rules Deployment

Deploy Firestore and Storage security rules using Firebase CLI:
```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 4. Affiliate Network Integration Setup

All affiliate credentials remain strictly server-side:
- **Amazon Associates India**: Set `AMAZON_ASSOCIATES_TAG`. Applied only to eligible `amazon.in` links after stripping conflicting tags.
- **Amazon Creators API**: Set `AMAZON_CREATORS_ACCESS_KEY`, `AMAZON_CREATORS_SECRET_KEY`, `AMAZON_CREATORS_PARTNER_TAG`.
- **Flipkart Affiliate API**: Set `FLIPKART_AFFILIATE_ID` and `FLIPKART_AFFILIATE_TOKEN`.
- **Cuelinks**: Set `CUELINKS_API_KEY`, `CUELINKS_PUB_ID`, and `CUELINKS_WEBSITE_APPROVED="true"` only after website approval. Direct Amazon links are excluded from Cuelinks wrapping to avoid conflicting tracking.
- **Admitad**: Set `ADMITAD_CLIENT_ID`, `ADMITAD_CLIENT_SECRET`, and `ADMITAD_WEBSITE_ID`.

Enable programs and approve campaigns inside `/admin/affiliates`. Until approved and configured, Dealo safely serves normal non-monetized retailer links.

---

## 5. Development, Testing & Production Build

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run dev
```

For scheduled price-expiration and retry maintenance, configure a cron trigger calling `POST /api/cron/sync` with header `Authorization: Bearer <CRON_SECRET>`.

---

## 6. Commercial Hosting Deployment

1. Provision a managed PostgreSQL database (e.g., AWS RDS, Google Cloud SQL, Neon/Supabase Postgres — note: do not use Supabase SDKs).
2. Deploy the Next.js application to Vercel, Google Cloud Run, or Node.js container hosting.
3. Configure all `.env.example` variables in your hosting provider's encrypted secret manager (never commit `.env.local`).
4. Ensure `DEALO_ALLOW_DEMO_FALLBACK="false"` in production.
5. Run `npx prisma migrate deploy` as part of the release step.
