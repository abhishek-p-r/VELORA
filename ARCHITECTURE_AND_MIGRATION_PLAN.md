# Califnco AquaPure — Architecture & BiteSpeed Migration Plan

## 1. Existing BiteSpeed Project Analysis (Read-Only Reference)

The existing `BiteSpeed-main` (`Tap Foods`) application was built with:
- **Backend**: Java 17/25, Jakarta EE 10 Servlets (`@WebServlet`), JSP 3.1 views, JDBC (`PreparedStatement`), BCrypt password hashing.
- **Database**: MySQL 8.0 (`users`, `admins`, `restaurants`, `menu`, `orders`, `order_items`, `payments`, `user_addresses`, `coupons`, `user_coupons`, `login_history`, `admin_logs`, `reviews`).
- **Frontend**: Server-rendered JSP pages with Glassmorphism dark CSS and vanilla JS fetch calls.

### Conceptually Reusable Functionality
| BiteSpeed Concept | Califnco AquaPure Equivalent | How It Is Reimplemented |
|---|---|---|
| Multi-role auth (`LoginServlet`, `RegisterServlet`) | Customer, Dealer & Admin RBAC | Firebase Authentication + `users/{uid}` & `dealers/{uid}` Firestore profiles + Firestore Security Rules |
| Restaurant menu catalog (`MenuDAO`, `menu.jsp`) | Water purifier product catalog | 55+ products across 10 purifier/spare categories in `products/{productId}` with Cloudinary imagery |
| Session cart (`CartServlet`) | Persistent mobile cart | Flutter `CartProvider` synced with `carts/{uid}` in Firestore + quantity & MOQ validation |
| Checkout & addresses (`CheckoutServlet`, `user_addresses`) | Checkout & OpenStreetMap address book | Flutter checkout + `flutter_map` + OSM Nominatim reverse geocoding saved to `users/{uid}/addresses` |
| Coupons (`CouponDAOImpl`, `coupons.jsp`) | Promotional discounts | Firestore `coupons/{code}` validated server-side / during order creation |
| Orders + line items + payment split (`PaymentServlet`, `OrderDAOImpl`) | Shared-ID order & payment lifecycle | Single `orderId` across Flutter, Backend API, Firestore (`orders/{orderId}`, `payments/{paymentId}`), and React Admin |
| Admin portal (`admin/dashboard.jsp`, `orders.jsp`, `payments.jsp`) | Real-time React Admin Dashboard | React + Vite + Tailwind + Recharts + Firestore `onSnapshot` live listeners |

### BiteSpeed Limitations & Technical Debt Eliminated
1. **Hardcoded admin bypass credentials** (`admin@123`, `admin123` in `LoginServlet.java`) -> **Replaced** with strict Firebase Auth + custom/Firestore role verification (`role == 'admin'`) and no plaintext password fallbacks.
2. **Unverified simulated payments** (`PaymentServlet.java` marked any non-COD payment as `SUCCESS` without gateway verification) -> **Replaced** with Razorpay Test Mode order creation + HMAC-SHA256 signature verification on the backend API (`backend-api`).
3. **Hardcoded fallback address/phone** (`MG Road...` in `PaymentServlet.java`) -> **Replaced** with strict form & OSM map address validation.
4. **Synchronous JSP page reloads** -> **Replaced** with real-time Firestore `onSnapshot` listeners in React Admin and `StreamBuilder` / `snapshots()` in Flutter.
5. **No B2B wholesale tier / MOQ** -> **Added** dedicated Dealer registration, Admin approval workflow (`pending` -> `approved`/`rejected`), wholesale `dealerPrice`, and Minimum Order Quantity (`minOrderQty`) enforced both in Firestore rules/backend and UI.

---

## 2. Cloud Firestore Data Model

- `users/{uid}`: `{ uid, name, email, phone, role: 'customer'|'dealer'|'admin', fcmToken, addressesCount, isActive, createdAt, updatedAt }`
- `users/{uid}/addresses/{addressId}`: `{ id, label, fullAddress, street, city, state, pincode, lat, lng, isDefault, createdAt }`
- `dealers/{uid}`: `{ uid, businessName, ownerName, gstNumber, email, phone, city, state, status: 'pending'|'approved'|'rejected', approvedBy, approvedAt, createdAt }`
- `products/{productId}`: `{ id, sku, name, category, description, imageUrl, customerPrice, dealerPrice, minOrderQty, stock, warranty, specs: {...}, isActive, featured, createdAt, updatedAt }`
- `carts/{uid}`: `{ uid, items: [{ productId, name, imageUrl, quantity, unitPriceSnapshot }], updatedAt }`
- `coupons/{code}`: `{ code, title, discountPercent, maxDiscount, minOrderAmount, isActive, expiresAt }`
- `orders/{orderId}`: `{ orderId, userId, userName, userEmail, userPhone, orderType: 'customer'|'dealer', items: [{ productId, name, category, imageUrl, quantity, unitPrice, lineTotal }], subtotal, discountAmount, couponCode, taxAmount, shippingFee, totalAmount, deliveryAddress: {...}, status: 'PLACED'|'CONFIRMED'|'DISPATCHED'|'DELIVERED'|'CANCELLED', paymentStatus: 'PENDING'|'PAID'|'FAILED'|'COD_PENDING', paymentId, razorpayOrderId, razorpayPaymentId, createdAt, updatedAt }`
- `payments/{paymentId}`: `{ paymentId, orderId, userId, amount, currency: 'INR', method: 'RAZORPAY'|'COD', status: 'CREATED'|'PAID'|'FAILED'|'PENDING', razorpayOrderId, razorpayPaymentId, razorpaySignatureVerified: boolean, createdAt, updatedAt }`
- `service_requests/{requestId}`: `{ requestId, userId, userName, userPhone, productId, productName, serviceType: 'INSTALLATION'|'FILTER_CHANGE'|'AMC'|'REPAIR', preferredDate, address, notes, status: 'OPEN'|'SCHEDULED'|'IN_PROGRESS'|'COMPLETED'|'CANCELLED', technicianName, createdAt, updatedAt }`
- `notifications/{notificationId}`: `{ id, userId, title, body, type, orderId, read: boolean, channels: { push, email, sms }, createdAt }`

---

## 3. Security Guarantees

- Customers **cannot** modify `users/{uid}.role`, `dealers/{uid}.status`, `products/*`, `payments/*`, or `orders/{orderId}.paymentStatus` / `totalAmount` from client code.
- Dealers only receive wholesale pricing when `dealers/{uid}.status == 'approved'` and `users/{uid}.role == 'dealer'`.
- Razorpay order creation and HMAC-SHA256 payment verification execute exclusively in `backend-api` using `RAZORPAY_KEY_SECRET` (never shipped in Flutter or React).
