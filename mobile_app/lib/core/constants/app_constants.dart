class AppConstants {
  static const String brandName = 'VELORA';
  static const String brandTagline = 'Velora • Engineered Purity by VELORA';

  // Override via --dart-define=BACKEND_API_URL=https://your-vercel-api.vercel.app
  static const String backendApiUrl = String.fromEnvironment(
    'BACKEND_API_URL',
    defaultValue: 'http://10.0.2.2:4000',
  );

  // Override via --dart-define=RAZORPAY_KEY_ID=rzp_test_xxxxx
  static const String razorpayKeyId = String.fromEnvironment(
    'RAZORPAY_KEY_ID',
    defaultValue: '',
  );

  static const List<String> productCategories = [
    'All',
    'RO Water Purifiers',
    'UV Water Purifiers',
    'UF Water Purifiers',
    'Water Dispensers',
    'Water Pumps',
    'RO Membranes',
    'Sediment Filters',
    'Carbon Filters',
    'Pre-Filters',
    'Spare Parts',
  ];

  static const List<String> serviceTypes = [
    'INSTALLATION',
    'FILTER_CHANGE',
    'AMC',
    'REPAIR',
  ];
}

