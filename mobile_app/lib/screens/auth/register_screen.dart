import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../providers/auth_provider.dart';

class RegisterScreen extends StatefulWidget {
  final bool initialDealerMode;
  const RegisterScreen({super.key, this.initialDealerMode = false});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  late bool _isDealer;
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _businessCtrl = TextEditingController();
  final _gstCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _isDealer = widget.initialDealerMode;
  }

  @override
  void dispose() {
    for (final c in [_nameCtrl, _emailCtrl, _phoneCtrl, _passwordCtrl, _businessCtrl, _gstCtrl, _cityCtrl, _stateCtrl]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    final auth = context.read<AuthProvider>();
    bool ok;
    if (_isDealer) {
      ok = await auth.registerDealer(
        ownerName: _nameCtrl.text,
        businessName: _businessCtrl.text,
        gstNumber: _gstCtrl.text,
        city: _cityCtrl.text,
        state: _stateCtrl.text,
        email: _emailCtrl.text,
        phone: _phoneCtrl.text,
        password: _passwordCtrl.text,
      );
    } else {
      ok = await auth.registerCustomer(
        name: _nameCtrl.text,
        email: _emailCtrl.text,
        phone: _phoneCtrl.text,
        password: _passwordCtrl.text,
      );
    }
    if (!mounted) return;
    if (ok) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            _isDealer
                ? 'Dealer application submitted! Wholesale pricing unlocks after Admin approval.'
                : 'Welcome to VELORA!',
          ),
        ),
      );
      Navigator.of(context).popUntil((route) => route.isFirst);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(title: Text(_isDealer ? 'Dealer Registration' : 'Customer Registration')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SegmentedButton<bool>(
                  segments: const [
                    ButtonSegment(value: false, label: Text('Customer'), icon: Icon(Icons.person)),
                    ButtonSegment(value: true, label: Text('Wholesale Dealer'), icon: Icon(Icons.business)),
                  ],
                  selected: {_isDealer},
                  onSelectionChanged: (v) => setState(() => _isDealer = v.first),
                ),
                const SizedBox(height: 18),
                if (_isDealer) ...[
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: VELORAColors.surfaceTint,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: VELORAColors.aqua.withValues(alpha: 0.3)),
                    ),
                    child: const Text(
                      'Dealer accounts require Admin verification before wholesale pricing and bulk MOQ checkout are enabled.',
                      style: TextStyle(fontSize: 12.5, color: VELORAColors.navy),
                    ),
                  ),
                  const SizedBox(height: 14),
                ],
                if (auth.error != null) ...[
                  Text(auth.error!, style: const TextStyle(color: VELORAColors.danger)),
                  const SizedBox(height: 12),
                ],
                TextFormField(
                  controller: _nameCtrl,
                  decoration: InputDecoration(labelText: _isDealer ? 'Owner Full Name' : 'Full Name'),
                  validator: (v) => (v == null || v.trim().length < 2) ? 'Enter your name' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Email Address'),
                  validator: (v) => (v == null || !v.contains('@')) ? 'Enter a valid email' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(labelText: 'Mobile Number (+91...)'),
                  validator: (v) => (v == null || v.trim().length < 10) ? 'Enter valid phone number' : null,
                ),
                if (_isDealer) ...[
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _businessCtrl,
                    decoration: const InputDecoration(labelText: 'Business / Firm Name'),
                    validator: (v) => (v == null || v.trim().isEmpty) ? 'Business name is required' : null,
                  ),
                  const SizedBox(height: 12),
                  TextFormField(
                    controller: _gstCtrl,
                    decoration: const InputDecoration(labelText: 'GSTIN Number'),
                    validator: (v) => (v == null || v.trim().length < 10) ? 'Enter valid GSTIN' : null,
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _cityCtrl,
                          decoration: const InputDecoration(labelText: 'City'),
                          validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextFormField(
                          controller: _stateCtrl,
                          decoration: const InputDecoration(labelText: 'State'),
                          validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                        ),
                      ),
                    ],
                  ),
                ],
                const SizedBox(height: 12),
                TextFormField(
                  controller: _passwordCtrl,
                  obscureText: true,
                  decoration: const InputDecoration(labelText: 'Password (min 6 chars)'),
                  validator: (v) => (v == null || v.length < 6) ? 'Minimum 6 characters' : null,
                ),
                const SizedBox(height: 20),
                ElevatedButton(
                  onPressed: auth.isLoading ? null : _submit,
                  child: auth.isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : Text(_isDealer ? 'Submit Dealer Application' : 'Create Account'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

