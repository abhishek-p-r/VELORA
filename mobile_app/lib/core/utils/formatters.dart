import 'package:intl/intl.dart';

class Formatters {
  static final _inr = NumberFormat.currency(
    locale: 'en_IN',
    symbol: '₹',
    decimalDigits: 0,
  );

  static String currency(num amount) => _inr.format(amount);

  static String dateTime(DateTime? dt) {
    if (dt == null) return 'Just now';
    return DateFormat('dd MMM yyyy, hh:mm a').format(dt);
  }
}

