# CALIFNCO AquaPure — Water Purifier E-Commerce Platform

An independent, production-structured B2C & B2B Wholesale Water Purifier E-Commerce ecosystem built for the **Califnco Software Developer Round 1 Assignment**, referencing architectural patterns from BiteSpeed (`BiteSpeed-main`, kept strictly untouched).

---

## Project Structure

```text
califnco-aquapure/
├── mobile_app/                  # Flutter + Material 3 Android App (Customer + Dealer)
├── admin-dashboard/             # React + Vite + Tailwind + Recharts Admin Web App (Vercel)
├── backend-api/                 # Node.js + Express + Vercel API (Razorpay & Notifications)
├── firebase/                    # Firestore Security Rules & Composite Indexes
├── seed/                        # 55-product catalog JSON + coupons + Firestore seeder
├── automation/                  # n8n Daily AI Instagram Publishing Workflow
├── .env.example                 # Free-tier environment variable template
├── ARCHITECTURE_AND_MIGRATION_PLAN.md
└── TESTING_CHECKLIST.md
```

---

## 1. Firebase Backend Setup (Free Spark Plan)

1. Create a new project in [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** -> Sign-in method: **Email/Password**.
3. Create **Cloud Firestore** database (Production mode).
4. Deploy security rules and indexes from `firebase/`:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
5. Create an Admin account in Firebase Auth, then add a document in Firestore `users/<ADMIN_UID>`:
   ```json
   {
     "uid": "<ADMIN_UID>",
     "name": "Califnco Admin",
     "email": "admin@califnco.com",
     "phone": "+919876543210",
     "role": "admin",
     "isActive": true
   }
   ```
6. Seed the 55 water purifier products and promotional coupons:
   - Either run `node seed/seed_firestore.mjs` (after configuring `backend-api/.env` with Firebase Admin Service Account keys), **OR** sign into the Admin Web Dashboard -> **Products** -> click **Seed 55 Products**.

---

## 2. Backend Verification & Notification API (`backend-api/`)

Handles authoritative role-based pricing, MOQ validation, Razorpay Test Mode order creation, HMAC-SHA256 payment verification, and free-tier notifications (FCM + EmailJS + TextBee SMS).

```bash
cd backend-api
cp ../.env.example .env   # Fill Firebase Admin + Razorpay Test keys
npm install
npm test                  # Runs 4 unit tests (pricing, MOQ, coupons, HMAC verification)
npm run dev               # Starts API on http://localhost:4000
```

Deploy to **Vercel** (optional for production/APK testing):
```bash
cd backend-api
vercel --prod
```

---

## 3. React Admin Dashboard (`admin-dashboard/`) — Vercel Deployment

```bash
cd admin-dashboard
npm install
cp ../.env.example .env   # Fill VITE_FIREBASE_* and VITE_BACKEND_API_URL
npm run dev               # Local dev server at http://localhost:5173
npm run build             # Production bundle in dist/
```

### Deploy Admin Panel to Vercel
1. Push `califnco-aquapure/` to a **new** GitHub repository (separate from BiteSpeed).
2. In Vercel -> **Add New Project** -> select `admin-dashboard` as the Root Directory.
3. Framework Preset: **Vite** (`npm run build`, output `dist`).
4. Add `VITE_FIREBASE_*`, `VITE_BACKEND_API_URL`, `VITE_CLOUDINARY_CLOUD_NAME`, and `VITE_CLOUDINARY_UPLOAD_PRESET` in Vercel Environment Variables.
5. `admin-dashboard/vercel.json` is preconfigured for React Router SPA rewrites.

---

## 4. Flutter Android Mobile App (`mobile_app/`) — APK Build

1. Install Flutter SDK (3.24+) and Android SDK.
2. Add `google-services.json` to `mobile_app/android/app/google-services.json` (or run `flutterfire configure`).
3. Build release APK:
   ```bash
   cd mobile_app
   flutter create --org com.califnco --project-name califnco_aquapure .
   flutter pub get
   flutter build apk --release \
     --dart-define=BACKEND_API_URL=https://your-backend-api.vercel.app \
     --dart-define=RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
   ```
   APK output: `mobile_app/build/app/outputs/flutter-apk/app-release.apk`.

---

## 5. Free-Tier External Services Configuration

| Feature | Service | Setup Notes |
|---|---|---|
| Auth & Real-Time DB | Firebase Spark Plan | Free tier covers Auth, Firestore, and FCM push |
| Payments | Razorpay Test Mode | Use `rzp_test_*` keys; zero KYC required |
| Maps & Address Picker | OpenStreetMap + Nominatim | `flutter_map` + OSM tiles; zero credit card required |
| Product Images | Cloudinary | Free tier unsigned upload preset for Admin uploads |
| Transactional Email | EmailJS | Free 200 emails/month via REST API in `backend-api` |
| SMS Alerts | TextBee | Free Android-device SMS gateway via `TEXTBEE_API_KEY` |
| AI Social Automation | n8n + Hugging Face + Groq + Meta Graph | Import `automation/n8n-califnco-instagram-workflow.json` |
