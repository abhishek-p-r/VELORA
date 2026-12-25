# Califnco AquaPure — Complete Verification & Testing Checklist

## 1. BiteSpeed Isolation Check
- [ ] Confirm zero files inside `BiteSpeed-main/` were modified or deleted.
- [ ] Confirm no commits or deployments were pushed to BiteSpeed's GitHub/Render.

## 2. Backend API & Security Rules
- [ ] Run `cd backend-api && npm test` -> 4/4 tests pass (`resolveEffectiveRole`, retail vs dealer pricing, MOQ enforcement, Razorpay HMAC-SHA256 verification).
- [ ] Verify unapproved dealer (`status: pending`) receives customer retail pricing and cannot place wholesale `orderType: 'dealer'` orders (blocked by both Firestore rules and `pricingService.js`).
- [ ] Verify client cannot tamper with `users/{uid}.role`, `dealers/{uid}.status`, `products/*`, or `orders/{orderId}.paymentStatus`.

## 3. Flutter Android App (Customer & Dealer)
- [ ] Run `flutter pub get` and `flutter analyze` inside `mobile_app/`.
- [ ] Register a Customer account -> verify Firestore `users/{uid}` created with `role: 'customer'`.
- [ ] Browse all 55 water purifier products across all 10 categories; test search & sort.
- [ ] Add items to cart, test quantity +/-, apply promo code `PURE10`.
- [ ] Pick delivery address via OpenStreetMap (`OsmMapPickerScreen`) and verify reverse-geocoded street/city/pincode.
- [ ] Test Razorpay Test Mode checkout (`rzp_test_...`) -> verify `/api/payments/verify` marks order `CONFIRMED` & `PAID` and decrements stock.
- [ ] Test Cash on Delivery checkout -> verify order created with `COD_PENDING`.
- [ ] Register a Dealer account -> confirm wholesale prices remain locked until Admin approves; after Admin approves, confirm dealer price + MOQ enforcement appear.
- [ ] Book a Service Request (Installation / Filter Change / AMC / Repair) and view ticket status.

## 4. React Admin Web Dashboard (Vercel)
- [ ] Run `cd admin-dashboard && npm install && npm run build` -> clean Vite production bundle.
- [ ] Sign in with an Admin account (`users/{uid}.role == 'admin'`).
- [ ] Click **Seed 55 Products** if Firestore `products` is empty -> verify 55 SKUs populate.
- [ ] Place an order on Flutter -> verify it appears **automatically without refreshing** on React Admin Orders page with the exact same `orderId`.
- [ ] Update order status to `DISPATCHED` -> verify mobile app tracking stepper updates live and notification is dispatched.
- [ ] Approve a pending Dealer -> verify dealer unlocks wholesale pricing on mobile.
- [ ] Assign technician to a Service Request -> verify mobile Service Desk updates live.

## 5. n8n AI Instagram Automation
- [ ] Import `automation/n8n-califnco-instagram-workflow.json` into n8n.
- [ ] Run manual test execution -> verify Hugging Face image generation, Groq caption/hashtags, Cloudinary URL, Meta Graph `id`, and Google Sheet `PUBLISHED` row update.
