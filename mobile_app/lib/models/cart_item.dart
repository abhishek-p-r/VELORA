import 'product.dart';

class CartItem {
  final Product product;
  int quantity;

  CartItem({
    required this.product,
    required this.quantity,
  });

  double lineTotal({required bool isApprovedDealer}) =>
      product.effectivePrice(isApprovedDealer: isApprovedDealer) * quantity;

  Map<String, dynamic> toOrderItemPayload() => {
        'productId': product.id,
        'quantity': quantity,
      };
}

