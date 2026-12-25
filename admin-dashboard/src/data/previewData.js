import seedProducts from './products_seed.json';
import seedCoupons from './coupons_seed.json';

export const PREVIEW_PRODUCTS = seedProducts;
export const PREVIEW_COUPONS = seedCoupons;

export const PREVIEW_DEALERS = [
  {
    uid: 'dealer-001',
    businessName: 'AquaCare Enterprises Chennai',
    ownerName: 'Ramesh Subramanian',
    gstNumber: '33AABCA1234F1Z5',
    email: 'ramesh@aquacare-chennai.in',
    phone: '+91 98401 22334',
    city: 'Chennai',
    state: 'Tamil Nadu',
    status: 'approved',
  },
  {
    uid: 'dealer-002',
    businessName: 'PureFlow Distributors',
    ownerName: 'Anitha Krishnan',
    gstNumber: '33BBCPD5678G1Z2',
    email: 'anitha@pureflowdist.in',
    phone: '+91 97908 44556',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    status: 'pending',
  },
];

export const PREVIEW_USERS = [
  {
    uid: 'cust-001',
    name: 'Karthik Rajan',
    email: 'karthik.rajan@example.com',
    phone: '+91 98840 11223',
    role: 'customer',
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    uid: 'cust-002',
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 98450 33445',
    role: 'customer',
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    uid: 'dealer-001',
    name: 'Ramesh Subramanian',
    email: 'ramesh@aquacare-chennai.in',
    phone: '+91 98401 22334',
    role: 'dealer',
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

export const PREVIEW_ORDERS = [
  {
    orderId: 'CF-M9X21-A4B1',
    userId: 'cust-001',
    userName: 'Karthik Rajan',
    userEmail: 'karthik.rajan@example.com',
    userPhone: '+91 98840 11223',
    orderType: 'customer',
    items: [
      {
        productId: 'calif-001',
        name: 'Velora AquaShield Pro 12L RO+UV+UF',
        quantity: 1,
        unitPrice: 14999,
        lineTotal: 14999,
      },
    ],
    totalAmount: 15929,
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
    paymentMethod: 'RAZORPAY',
    deliveryAddress: {
      fullAddress: '24 Anna Salai, Saidapet',
      city: 'Chennai',
      pincode: '600015',
    },
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    orderId: 'CF-M9X22-D9F2',
    userId: 'dealer-001',
    userName: 'AquaCare Enterprises Chennai',
    userEmail: 'ramesh@aquacare-chennai.in',
    userPhone: '+91 98401 22334',
    orderType: 'dealer',
    items: [
      {
        productId: 'calif-001',
        name: 'Velora AquaShield Pro 12L RO+UV+UF',
        quantity: 5,
        unitPrice: 10999,
        lineTotal: 54995,
      },
    ],
    totalAmount: 64894,
    status: 'DISPATCHED',
    paymentStatus: 'PAID',
    paymentMethod: 'RAZORPAY',
    deliveryAddress: {
      fullAddress: 'Plot 12, Industrial Estate, Guindy',
      city: 'Chennai',
      pincode: '600032',
    },
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    orderId: 'CF-M9X23-C1E8',
    userId: 'cust-002',
    userName: 'Priya Nair',
    userEmail: 'priya.nair@example.com',
    userPhone: '+91 98450 33445',
    orderType: 'customer',
    items: [
      {
        productId: 'calif-008',
        name: 'Velora UltraRay Wall-Mount UV+UF 8L',
        quantity: 1,
        unitPrice: 8499,
        lineTotal: 8499,
      },
    ],
    totalAmount: 10029,
    status: 'PLACED',
    paymentStatus: 'COD_PENDING',
    paymentMethod: 'COD',
    deliveryAddress: {
      fullAddress: '18 Indiranagar 100ft Road',
      city: 'Bengaluru',
      pincode: '560038',
    },
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

export const PREVIEW_PAYMENTS = [
  {
    paymentId: 'PAY-CF-M9X21-A4B1',
    orderId: 'CF-M9X21-A4B1',
    amount: 15929,
    method: 'RAZORPAY',
    razorpayPaymentId: 'pay_RzpTest90123',
    razorpaySignatureVerified: true,
    status: 'PAID',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    paymentId: 'PAY-CF-M9X22-D9F2',
    orderId: 'CF-M9X22-D9F2',
    amount: 64894,
    method: 'RAZORPAY',
    razorpayPaymentId: 'pay_RzpTest90124',
    razorpaySignatureVerified: true,
    status: 'PAID',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    paymentId: 'PAY-CF-M9X23-C1E8',
    orderId: 'CF-M9X23-C1E8',
    amount: 10029,
    method: 'COD',
    razorpayPaymentId: null,
    razorpaySignatureVerified: false,
    status: 'PENDING',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

export const PREVIEW_SERVICES = [
  {
    docId: 'srv-101',
    requestId: 'SRV-948201',
    userName: 'Karthik Rajan',
    userPhone: '+91 98840 11223',
    productName: 'Velora AquaShield Pro 12L RO+UV+UF',
    serviceType: 'INSTALLATION',
    preferredDate: 'Tomorrow, 10:00 AM - 1:00 PM',
    address: '24 Anna Salai, Saidapet, Chennai',
    technicianName: 'Arun Kumar (Saidapet Zone)',
    status: 'SCHEDULED',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    docId: 'srv-102',
    requestId: 'SRV-948209',
    userName: 'Priya Nair',
    userPhone: '+91 98450 33445',
    productName: 'Velora UltraRay Wall-Mount UV+UF 8L',
    serviceType: 'AMC',
    preferredDate: 'Weekend, 2:00 PM - 5:00 PM',
    address: '18 Indiranagar 100ft Road, Bengaluru',
    status: 'OPEN',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

