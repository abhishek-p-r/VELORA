import 'package:flutter/material.dart';
import '../core/theme/app_theme.dart';
import '../core/utils/formatters.dart';
import '../models/product.dart';
import '../services/catalog_service.dart';

class AquaChatbotSheet extends StatefulWidget {
  final bool isApprovedDealer;
  const AquaChatbotSheet({super.key, required this.isApprovedDealer});

  @override
  State<AquaChatbotSheet> createState() => _AquaChatbotSheetState();
}

class _AquaChatbotSheetState extends State<AquaChatbotSheet> {
  final _ctrl = TextEditingController();
  final List<Map<String, dynamic>> _messages = [
    {
      'sender': 'bot',
      'text': 'Hi! I am Velora AI, your VELORA Water Purity Advisor. Ask about RO/UV purifiers, TDS levels, dealer MOQ pricing, or coupons!',
      'products': <Product>[],
    },
  ];

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  Future<void> _send(String raw) async {
    final q = raw.trim();
    if (q.isEmpty) return;
    _ctrl.clear();
    setState(() {
      _messages.add({'sender': 'user', 'text': q, 'products': <Product>[]});
    });

    final catalog = await CatalogService().loadLocalSeedProducts();
    final ql = q.toLowerCase();
    String reply;
    List<Product> recs = [];

    if (ql.contains('coupon') || ql.contains('discount') || ql.contains('promo')) {
      reply = 'Active promo codes:\n• PURE10 (10% off, min ₹2,500)\n• AQUA15 (15% off RO/UV, min ₹8,000)\n• FILTER20 (20% off filters, min ₹1,000)\n• DEALER5 (5% bulk dealer rebate)';
    } else if (ql.contains('dealer') || ql.contains('wholesale') || ql.contains('moq')) {
      reply = 'Approved VELORA Dealers receive wholesale rates & zero shipping fees. Top wholesale SKUs:';
      recs = catalog.take(3).toList();
    } else if (ql.contains('borewell') || ql.contains('tds') || ql.contains('ro')) {
      reply = 'For borewell / high-TDS water (500–3000 ppm), choose our multi-stage RO + UV systems:';
      recs = catalog.where((p) => p.category == 'RO Water Purifiers').take(3).toList();
    } else if (ql.contains('uv') || ql.contains('municipal')) {
      reply = 'For municipal water (<300 ppm TDS), UV + UF systems retain essential minerals:';
      recs = catalog.where((p) => p.category == 'UV Water Purifiers').take(3).toList();
    } else {
      recs = catalog
          .where((p) => p.name.toLowerCase().contains(ql) || p.category.toLowerCase().contains(ql))
          .take(3)
          .toList();
      reply = recs.isNotEmpty
          ? 'Here are the best Velora matches for "$q":'
          : 'Try asking about borewell RO purifiers, UV systems, dispensers, dealer MOQ, or active coupons!';
    }

    if (!mounted) return;
    setState(() {
      _messages.add({'sender': 'bot', 'text': reply, 'products': recs});
    });
  }

  @override
  Widget build(BuildContext context) {
    return DraggableScrollableSheet(
      initialChildSize: 0.72,
      minChildSize: 0.5,
      maxChildSize: 0.92,
      expand: false,
      builder: (context, scrollCtrl) {
        return Column(
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                color: VELORAColors.navy,
                borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
              ),
              child: Row(
                children: [
                  const CircleAvatar(
                    backgroundColor: VELORAColors.turquoise,
                    child: Icon(Icons.auto_awesome, color: Colors.white),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Velora AI Assistant', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15)),
                        Text('VELORA Water & Dealer Advisor', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
            ),
            Expanded(
              child: ListView.builder(
                controller: scrollCtrl,
                padding: const EdgeInsets.all(16),
                itemCount: _messages.length,
                itemBuilder: (_, idx) {
                  final m = _messages[idx];
                  final isUser = m['sender'] == 'user';
                  final recs = m['products'] as List<Product>;
                  return Align(
                    alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                    child: Column(
                      crossAxisAlignment: isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                      children: [
                        Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.all(12),
                          constraints: const BoxConstraints(maxWidth: 290),
                          decoration: BoxDecoration(
                            color: isUser ? VELORAColors.navy : VELORAColors.surfaceTint,
                            borderRadius: BorderRadius.circular(14),
                            border: isUser ? null : Border.all(color: VELORAColors.border),
                          ),
                          child: Text(
                            m['text'].toString(),
                            style: TextStyle(color: isUser ? Colors.white : VELORAColors.navy, fontSize: 13),
                          ),
                        ),
                        ...recs.map((p) => Container(
                              margin: const EdgeInsets.only(bottom: 6),
                              padding: const EdgeInsets.all(10),
                              width: 280,
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: VELORAColors.border),
                              ),
                              child: Row(
                                children: [
                                  const Icon(Icons.water_drop, color: VELORAColors.aqua),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(p.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                                        Text(
                                          Formatters.currency(p.effectivePrice(isApprovedDealer: widget.isApprovedDealer)),
                                          style: const TextStyle(color: VELORAColors.aqua, fontWeight: FontWeight.w800, fontSize: 12),
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            )),
                      ],
                    ),
                  );
                },
              ),
            ),
            SafeArea(
              child: Padding(
                padding: EdgeInsets.fromLTRB(12, 8, 12, MediaQuery.of(context).viewInsets.bottom + 12),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _ctrl,
                        decoration: const InputDecoration(hintText: 'Ask about TDS, RO, dealer MOQ...'),
                        onSubmitted: _send,
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      style: IconButton.styleFrom(backgroundColor: VELORAColors.navy),
                      onPressed: () => _send(_ctrl.text),
                      icon: const Icon(Icons.send, color: Colors.white),
                    ),
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

