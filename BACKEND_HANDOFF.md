# SAMITECH Corporation — Backend Engineering Handoff Guide

This document summarizes everything already built in the SAMITECH Corporation web application (`samitech237.com` / `https://samitech-corporation.vercel.app/`) and outlines the exact backend architecture, data models, Firebase setup, and remaining server-side work required to take the platform to full production.

---

## 1. Tech Stack & Local Setup

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Recharts, Lucide icons
- **Server Shell:** Node.js + Express (`server.ts`, port `3000`) — currently mounts Vite in dev, serves `dist/` in production, and exposes `GET /api/health`
- **Current Data & Auth Layer:** Firebase v13 (Firestore, Firebase Authentication with Google Sign-In, Firebase Cloud Storage)

### Commands
```bash
npm install          # Install dependencies
npm run dev          # Start Express + Vite dev server on http://localhost:3000
npm run lint         # TypeScript type-check (tsc --noEmit)
npm run build        # Build production SPA into dist/
npm start            # Run production server (node server.ts)
npx eslint firestore.rules  # Lint Firestore security rules
```

---

## 2. Key Files to Read First

| File | Purpose |
| --- | --- |
| `server.ts` | Express server entry point. Add all custom `/api/*` routes, webhooks, and middleware here. |
| `src/context/SiteContentContext.tsx` | **Single frontend data layer.** Contains all Firestore reads, real-time listeners, admin CMS CRUD writers, public intake submission functions, and Google Auth state. If migrating off direct Firestore writes to REST/SQL APIs, this is the primary file to adapt. |
| `src/data/submissionsData.ts` | TypeScript interfaces, status enums, and reference ID helpers (`SAM-INQ-*`, `SAM-APP-*`, `SAM-TRK-*`, `SAM-ORD-*`) for all user submissions. |
| `src/lib/firebase.ts` | Firebase app initialization, Firestore named database connection, Auth provider, and Cloud Storage upload helpers (`uploadDocumentToCloudStorage`, `uploadImageToCloudStorage`, `uploadJsonSnapshotToStorage`). |
| `src/context/CartContext.tsx` | Client-side multi-item Hardware Cart persisted in `localStorage` (`samitech_cart_v1`). |
| `firebase-blueprint.json` | Full JSON Schema specification of all 14 Firestore collections. |
| `firestore.rules` | Deployed Firestore security & field validation rules. |
| `storage.rules` & `storage.cors.json` | Cloud Storage access rules and CORS origins (must be deployed to the Storage bucket — see Section 6). |
| `firebase-applet-config.json` | Non-secret client Firebase project metadata (`projectId`, `firestoreDatabaseId`, `storageBucket`, `authDomain`). |

---

## 3. What Is Already Built & Working

### Public Website Routes (SPA — `src/App.tsx`)
- `/` — Home (hero video, KPI proof bar, services, case studies, communities, careers, FAQs)
- `/about` — Company story, KPIs, core values, milestones, growth & uptime charts
- `/services` & `/services/:slug` — Engineering service catalog & dedicated service layouts
- `/products` & `/products/:id` — Hardware catalog, multi-image product detail configurator (quantity + installation toggle), and slide-over **Hardware Order Cart (`CartDrawer.tsx`)**
- `/projects` — Filterable case studies portfolio + modal inspection
- `/team` & `/team/:slug` — Leadership directory & individual executive profile pages
- `/communities` — Developer groups, tech portal, and WhatsApp channels
- `/careers` — Open roles/internships + `CareerApplicationModal` with CV upload
- `/contact` — Contact form (`ContactPage.tsx`) + global `ContactModal`
- `/legal`, `/privacy`, `/terms`, `/warranty-refunds`, `/cookies` — All 5 legal & compliance pages (linked from footer, forms, checkout, and `public/sitemap.xml`)
- `/control-panel` — Authenticated Admin CMS & Operations Portal

### Live Public Intake Flows (Already Saving to Firestore + Storage)
1. **Contact Page & Consultation Modal** (`submitInquiry`)
   - Saves to `site_inquiries/{SAM-INQ-*}` with loading, server error/retry UI, and returned ticket ID.
2. **Career Applications** (`submitCareerApplication`)
   - Uploads CV (`.pdf`, `.doc`, `.docx`, max 5 MB) to Cloud Storage `career-applications/` with live progress bar and upload caching on retry, then saves to `career_applications/{SAM-APP-*}`.
3. **Authorized Equipment Tracking Intake** (`submitTrackingCase`)
   - 3-step intake (device/IMEI, ownership proof receipt upload to `tracking-proofs/` up to 8 MB, MTN MoMo payer number & legal declaration), then saves to `tracking_cases/{SAM-TRK-*}` with `paymentStatus: 'pending'` and `recoveryStage: 'intake_received'`.
4. **Hardware Cart Checkout** (`submitProductOrder`)
   - Saves multi-item cart (line items, quantities, installation flags, fixed subtotal XAF, quote item flags, customer contact & delivery city) to `product_orders/{SAM-ORD-*}`, returns the saved order reference ID, clears the cart, and opens a pre-formatted WhatsApp dispatch link.

### Admin Control Panel (`/control-panel`)
- **Auth:** Google Sign-In gated by `admin_users/{email}` allowlist (`role: 'super_admin' | 'editor'`, `active: boolean`). Bootstrapped super admin: `chediland266@gmail.com`; bootstrapped editor: `samitech237@gmail.com`.
- **CMS Tabs:** Full create/edit/delete for Products, Services, Projects, Team, Communities, Careers, FAQs, Contact/WhatsApp/About/Telemetry/All 5 Legal Policies (`site_settings/global`), Admin Access, and Cloud Sync snapshot (`site_backups/project-manifest`).
- **Operations Inbox Tabs (`OperationsTabs.tsx`):**
  - **Inquiries Inbox:** Filter (`new`, `in_progress`, `resolved`), inspect message, reply via email, save `adminNotes`.
  - **Recruitment / Applications:** Filter (`submitted`, `shortlisted`, `interview`, `rejected`), read technical answers, preview/download uploaded CVs, message candidate on WhatsApp/email, save `reviewerNotes`.
  - **Tracking Desk:** Filter by MoMo pending or recovery stage (`intake_received` → `ownership_verified` → `active_trace` → `law_enforcement` → `recovered` → `closed`), inspect uploaded ownership proof image/PDF, toggle `paymentStatus` (`pending`, `verified`, `refunded`), message owner on WhatsApp, save `operatorNotes`.
  - **Orders & Quotes:** Filter by status (`new`, `confirmed`, `dispatched`, `completed`, `cancelled`) or `needs_install`, inspect line items, set `installationStatus` (`not_needed`, `pending_schedule`, `scheduled`, `installed`) & `scheduledDate`, send WhatsApp status update to customer, save `fulfillmentNotes`.

---

## 4. Data Model Summary (Firestore)

Database ID: `ai-studio-samitech-7e2711cf-41df-40ab-a091-b29b88cf33ba` (see `firebase-blueprint.json` for full field-by-field schemas).

### Public-Read / Admin-Write CMS Collections
- `site_settings/global` — Global contact, WhatsApp, About KPIs/values/milestones, telemetry charts, career perks, and all 5 legal policy section arrays.
- `site_products/{productId}` — Hardware catalog items, galleries, specs, pricing (`fixed` / `quote`, `unitPriceXaf`), FAQs.
- `site_services/{slug}` — Service division details, metrics, capabilities, process steps, tech stack, FAQs.
- `site_projects/{projectId}` — Portfolio case studies and metrics.
- `site_team/{memberId}` — Team member profiles, experience, education, achievements, socials.
- `site_communities/{communityId}` — Community links and descriptions.
- `site_careers/{careerId}` — Job & internship listings (`isOpen`).
- `site_faqs/{faqId}` — Homepage/global FAQs.

### Public-Create / Admin-Read-Update-Delete Operations Collections
- `site_inquiries/{SAM-INQ-*}`
- `career_applications/{SAM-APP-*}`
- `tracking_cases/{SAM-TRK-*}`
- `product_orders/{SAM-ORD-*}`

### Admin-Only Collections
- `admin_users/{email}` — Admin allowlist (`super_admin` can manage all; `editor` can read list).
- `site_backups/project-manifest` — Snapshot metadata + Cloud Storage backup JSON link.

### Cloud Storage Paths (Bucket: `tough-flare-8hnbb.firebasestorage.app`)
- `samitech-media/**` — Public read, admin write (images < 10 MB)
- `career-applications/**` — Admin read, public write (PDF/DOC/DOCX < 5 MB)
- `tracking-proofs/**` — Admin read, public write (images/PDF < 8 MB)
- `backups/**` — Admin read/write (JSON snapshot < 15 MB)

---

## 5. Backend Work Still To Be Built

Below is the prioritized scope for the backend engineer:

### Priority 1 — Firebase Console & Infrastructure Activation (Immediate)
1. **Authorize Production Domains in Firebase Auth:**
   - Firebase Console → *Authentication → Settings → Authorized domains* → add:
     - `samitech-corporation.vercel.app`
     - `samitech237.com`
     - `www.samitech237.com`
2. **Deploy `storage.rules` & Apply `storage.cors.json`:**
   - Deploy `storage.rules` via Firebase CLI (`firebase deploy --only storage`).
   - Apply CORS to the bucket so CV and ownership-proof uploads succeed from Vercel and `samitech237.com`:
     ```bash
     gsutil cors set storage.cors.json gs://tough-flare-8hnbb.firebasestorage.app
     ```
   - *(Optional)* Sync `storage.rules` admin check with Firestore `admin_users` (using custom auth claims or Firestore cross-service rules) if additional editors beyond the 2 bootstrapped emails need direct Storage read/write access.

### Priority 2 — MTN Mobile Money (MoMo) Payment Integration (`tracking_cases`)
Currently, `TrackingIntakeModal` collects the payer's MTN MoMo number and saves `paymentStatus: 'pending'` for manual operator verification.
- Build server-side endpoints in `server.ts` (or Cloud Functions):
  - `POST /api/momo/request-payment` — Initiates an MTN MoMo Collection Request-to-Pay prompt for the selected tier fee (`10,000` / `15,000` / `25,000` / `50,000 XAF`) linked to `caseId`.
  - `POST /api/momo/webhook` (and/or polling `GET /api/momo/status/:caseId`) — Verifies callback signature/status, records `momoTransactionId`, and updates `tracking_cases/{caseId}.paymentStatus` to `'verified'` (or `'refunded'` on refund).
- Store MTN MoMo subscription key, API user, API key, and callback secret strictly in server environment variables (never exposed to the client).

### Priority 3 — Automated Email & Team Notifications
Currently, submissions are stored in Firestore and users optionally click WhatsApp. Add transactional notifications via Resend / SendGrid / SMTP (and optionally WhatsApp Business Cloud API):
- **On new `site_inquiries`:** Send confirmation email with `SAM-INQ-*` ticket ID to sender + alert email to `samitech237@gmail.com`.
- **On new `career_applications`:** Send acknowledgement email with `SAM-APP-*` ID to candidate + alert HR/admin desk.
- **On new `tracking_cases`:** Send urgent alert to Operations Desk + case confirmation receipt to device owner.
- **On new `product_orders`:** Send itemized order summary (`SAM-ORD-*`) to customer (if email provided) and hardware fulfillment team.
- **On status changes in Control Panel:** Optionally email customer/candidate when status changes (e.g., `shortlisted`, `interview`, `confirmed`, `dispatched`, `ownership_verified`, `recovered`).

### Priority 4 — Abuse Protection, Rate Limiting & Server-Side Validation
Public write rules currently allow unauthenticated `create` on the 4 intake collections (`site_inquiries`, `career_applications`, `tracking_cases`, `product_orders`) with strict schema checks. To prevent spam/abuse in production:
- Enable **Firebase App Check** (reCAPTCHA v3 / Cloudflare Turnstile) and/or route public submissions through rate-limited Express endpoints:
  - `POST /api/inquiries`
  - `POST /api/applications`
  - `POST /api/tracking-cases`
  - `POST /api/orders`
- Once moved server-side via Firebase Admin SDK, tighten `allow create: if false;` on those 4 collections in `firestore.rules` so only the backend server can write them.

### Priority 5 — File Security, Retention & Admin Auth Hardening
- **Short-lived Signed URLs:** Generate expiring signed download URLs on the backend for admin CV & ownership-proof previews instead of long-lived token URLs.
- **Scheduled Retention Cleanup:** Enforce the data retention schedules published on `/privacy` (e.g., auto-purge closed tracking ownership receipts after case closure window and expired recruitment CVs via a scheduled job / Cloud Scheduler).
- **Admin Custom Claims:** Issue Firebase Auth custom claims (`admin: true`, `role: 'super_admin' | 'editor'`) via Firebase Admin SDK so both Firestore and Cloud Storage rules verify roles cleanly without hardcoded emails.

### Optional — Migrating Off Firebase to Custom Backend / SQL
If SAMITECH prefers PostgreSQL/MySQL or a standalone REST API instead of Firestore:
1. Keep all frontend components and TypeScript models (`src/data/*`) unchanged.
2. Implement the REST endpoints in `server.ts` (or a separate backend service) matching the payloads in `firebase-blueprint.json` and `src/data/submissionsData.ts`.
3. Replace only the Firebase calls inside `src/context/SiteContentContext.tsx` and `src/lib/firebase.ts` with `fetch('/api/...')` calls and JWT/session auth for `/control-panel`.

---

## 6. Recommended Environment Variables (Backend)

Add these to your production hosting environment (Vercel / Cloud Run / VPS) — **never commit real values to Git**:

```env
NODE_ENV=production
PORT=3000
APP_URL=https://samitech237.com

# Firebase Admin SDK (for server-side writes, webhooks, signed URLs)
FIREBASE_PROJECT_ID=tough-flare-8hnbb
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Transactional Email (Resend / SendGrid / SMTP)
EMAIL_PROVIDER_API_KEY=
EMAIL_FROM=noreply@samitech237.com
ADMIN_NOTIFICATION_EMAIL=samitech237@gmail.com

# MTN Mobile Money API (Collection)
MOMO_ENV=sandbox
MOMO_SUBSCRIPTION_KEY=
MOMO_API_USER=
MOMO_API_KEY=
MOMO_WEBHOOK_SECRET=

# Optional Bot Protection
TURNSTILE_SECRET_KEY=
```
