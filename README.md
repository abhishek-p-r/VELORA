<p align="center">
  <img src="docs/screenshots/velora-logo.png" alt="VELORA Logo" width="260" />
</p>

# VELORA — Smart Water Purification E-Commerce Platform

An independent B2C & B2B Wholesale Water Purifier E-Commerce ecosystem (**Flutter Android App + React/Vite Admin Console + Node.js Payment & Notification API + Firebase + n8n AI Instagram Automation**).

> **Security Note on Passwords & Secrets**: Real passwords, Firebase Admin private keys, Razorpay secrets, and API tokens are **never** hardcoded or committed to GitHub (`.gitignore` excludes `.env`). Instead, use [`.env.example`](.env.example) and [`seed/create_admin.mjs`](seed/create_admin.mjs) to configure credentials securely in your local or Vercel environment.

---

## Screenshots

### Storefront Home Page (`http://localhost:5173/`)
![VELORA Storefront Home](docs/screenshots/storefront-home.png)

### Admin Executive Overview & Analytics (`/admin`)
![VELORA Admin Overview](docs/screenshots/admin-overview.png)

### Mobile Admin & Responsive Orders (`/admin/orders` @ `390x844`)
![VELORA Mobile Orders](docs/screenshots/mobile-orders.png)

---

## System Architecture & How It Works

```mermaid
flowchart TB
    subgraph Clients["Client Applications"]
        M["Flutter Android App\n(Customer + Dealer B2B + Velora AI)"]
        W["React + Vite Web App\n(Storefront Home + Real-Time Admin + Velora AI)"]
    end

    subgraph API["Backend Verification & Notification API (Node.js / Vercel)"]
        P["Pricing & MOQ Engine\n(pricingService.js)"]
        R["Razorpay Test Mode\n(HMAC-SHA256 Verification)"]
        N["Multi-Channel Notifier\n(FCM + EmailJS + TextBee SMS)"]
        C["Velora AI Chat Endpoint\n(/api/chat via Groq or Catalog)"]
    end

    subgraph Firebase["Firebase Backend (Spark Free Tier)"]
        FA["Firebase Authentication\n(Customer / Dealer / Admin)"]
        FS["Cloud Firestore\n(Real-Time onSnapshot & Security Rules)"]
        FCM["Firebase Cloud Messaging"]
    end

    subgraph External["Free-Tier Integrations"]
        OSM["OpenStreetMap + Nominatim\n(Address Pin & Reverse Geocode)"]
        CLD["Cloudinary\n(Product Image CDN)"]
        N8N["n8n Daily Workflow\n(Sheets -> HuggingFace -> Groq -> IG Graph API)"]
    end

    M --> FA
    M --> FS
    M --> OSM
    M --> API
    W --> FA
    W --> FS
    W --> CLD
    W --> API
    API --> FS
    API --> FCM
    N8N --> CLD
```

### How Key Workflows Operate

1. **Role-Based Access & Dealer Wholesale Pricing (`pricingService.js` & `firestore.rules`)**
   - **Customers** register with `role: "customer"` and see retail `customerPrice`.
   - **Dealers** register with Business Name, GSTIN, and City -> creates `dealers/{uid}` with `status: "pending"`. Until an Admin approves them in `/admin/dealers`, Firestore rules and the backend API restrict them to retail pricing.
   - Once **Approved**, the mobile app unlocks wholesale `dealerPrice`, displays `MOQ` badges, and enforces Minimum Order Quantity (`minOrderQty`) per SKU on both client and server.

2. **Checkout, Shared Order ID & Razorpay Verification**
   ```mermaid
   sequenceDiagram
       participant App as Flutter App
       participant API as backend-api
       participant RZP as Razorpay Test API
       participant DB as Cloud Firestore
       participant Admin as React Admin (onSnapshot)

       App->>API: POST /api/orders/create (items, coupon, OSM address)
       API->>DB: Verify role, dealer approval, stock & MOQ
       API->>RZP: Create Test Order (rzp_test_*)
       API->>DB: Write orders/{orderId} + payments/{paymentId}
       DB-->>Admin: Real-time new order appears automatically
       App->>RZP: Customer completes Razorpay checkout
       App->>API: POST /api/payments/verify (razorpay_signature)
       API->>API: Verify HMAC-SHA256 signature
       API->>DB: Atomic tx: paymentStatus=PAID, status=CONFIRMED, decrement stock
       API-->>App: Order & payment confirmation (FCM + EmailJS + TextBee)
   ```

3. **AI Chatbot (`Velora AI`)**
   - Available as a floating assistant on both the Web Storefront/Admin and the Flutter Mobile App (`aqua_chatbot_sheet.dart`).
   - Calls `POST /api/chat` (Groq Llama 3.3 when `GROQ_API_KEY` is set) and falls back cleanly to catalog-grounded recommendations (borewell high-TDS RO vs. municipal UV/UF, dealer MOQ rates, active coupons, AMC service).

4. **Daily AI Instagram Automation (`automation/n8n-califnco-instagram-workflow.json`)**
   - Runs daily -> reads the next unpublished SKU from Google Sheets -> generates studio imagery via Hugging Face -> writes caption + hashtags via Groq -> uploads to Cloudinary -> publishes to Meta Instagram Graph API -> verifies media `id` -> marks row `PUBLISHED` or `FAILED` to prevent duplicates.

---

## Admin Password, User Roles & Credentials Setup

No default admin password or plaintext secret is stored in source code. Follow these steps to set up your own Admin login and service credentials:

### 1. Create Your Admin Login & Password
1. In **Firebase Console** -> **Authentication** -> enable **Email/Password**.
2. Create a Service Account key (`Project Settings -> Service Accounts -> Generate new private key`) and add `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` to `backend-api/.env`.
3. Run the admin bootstrap script with your chosen email and strong password:
   ```bash
   ADMIN_EMAIL="admin@velorapure.com" ADMIN_PASSWORD="YourStrongAdminPassword!" node seed/create_admin.mjs
   ```
   This creates the user in Firebase Auth and sets `users/{uid}.role = "admin"` in Firestore.
4. Sign in at `http://localhost:5173/admin` (or your Vercel URL) using that email and password.
   *(When `admin-dashboard/.env` has no Firebase keys yet, the login page offers **Launch Interactive UI Preview** to inspect the 55-product catalog and sample dashboard data.)*

### 2. Customer & Dealer Accounts
- **Customers** and **Dealers** register directly in the Flutter Mobile App (`RegisterScreen`) using Firebase Authentication Email/Password, with **Forgot Password** reset emails handled by `FirebaseAuth.sendPasswordResetEmail`.
- **Admins** approve or reject pending dealers in `/admin/dealers`.

### 3. Free-Tier Environment Variables (`.env.example`)

| File / Target | Required Variables | Purpose |
|---|---|---|
| `admin-dashboard/.env` | `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_BACKEND_API_URL`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Web Firebase Auth, Firestore live sync, Cloudinary image upload |
| `backend-api/.env` | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `EMAILJS_*`, `TEXTBEE_*`, `GROQ_API_KEY` | Authoritative pricing, Razorpay HMAC-SHA256 verification, FCM/EmailJS/SMS, Velora AI |
| `mobile_app/` (`--dart-define`) | `BACKEND_API_URL`, `RAZORPAY_KEY_ID`, plus `google-services.json` | Flutter Android app backend & Razorpay Test checkout |
| `n8n` environment | `GOOGLE_SHEETS_SPREADSHEET_ID`, `HUGGINGFACE_API_TOKEN`, `GROQ_API_KEY`, `CLOUDINARY_*`, `META_IG_USER_ID`, `META_IG_ACCESS_TOKEN` | Automated daily Instagram publishing |

---

## Quick Start & Deployment

### Backend API (`backend-api/`)
```bash
cd backend-api
cp ../.env.example .env
npm install
npm test        # 4/4 unit tests (pricing, MOQ, coupons, HMAC-SHA256 verification)
npm run dev     # http://localhost:4000
```

### Seed 55 Products & Coupons
```bash
node seed/seed_firestore.mjs
```
*(Or click **Seed 55 Products** / **Seed Default Coupons** inside the Admin Console.)*

### React Storefront & Admin Console (`admin-dashboard/`) — Vercel
```bash
cd admin-dashboard
npm install
npm run dev     # http://localhost:5173 (Storefront at /, Admin at /admin)
npm run build   # Production bundle in dist/
```
Deploy `admin-dashboard` to Vercel using the included [`admin-dashboard/vercel.json`](admin-dashboard/vercel.json) SPA rewrite configuration.

### Flutter Android App (`mobile_app/`) — APK Build
See [`mobile_app/README_FLUTTER.md`](mobile_app/README_FLUTTER.md) for `flutter create`, `google-services.json`, and `flutter build apk --release` instructions.

---

## Project Structure

```text
├── mobile_app/                  # Flutter + Material 3 Android App (Customer + Dealer + Velora AI)
├── admin-dashboard/             # React + Vite + Tailwind + Recharts Storefront & Admin Console
├── backend-api/                 # Node.js + Express + Vercel API (Razorpay, MOQ, Chat & Notifications)
├── firebase/                    # Firestore Security Rules & Composite Indexes
├── seed/                        # 55-product catalog JSON + coupons + admin & DB seed scripts
├── automation/                  # n8n Daily AI Instagram Publishing Workflow
├── docs/screenshots/            # Logo & verified UI screenshots
├── .env.example                 # Environment variables template (no secrets committed)
├── ARCHITECTURE_AND_MIGRATION_PLAN.md
└── TESTING_CHECKLIST.md
```
