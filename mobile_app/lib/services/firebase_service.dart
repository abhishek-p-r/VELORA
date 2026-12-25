import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import '../firebase_options.dart';

class FirebaseService {
  static bool _initialized = false;
  static bool get isReady => _initialized;

  static Future<void> initialize() async {
    if (_initialized) return;
    if (!DefaultFirebaseOptions.isConfigured) {
      // Allow graceful degraded startup when google-services.json / --dart-define is not yet bound
      try {
        await Firebase.initializeApp();
        _initialized = true;
      } catch (_) {
        _initialized = false;
        return;
      }
    } else {
      await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
      _initialized = true;
    }

    if (_initialized) {
      await _initMessaging();
    }
  }

  static Future<void> _initMessaging() async {
    try {
      final messaging = FirebaseMessaging.instance;
      await messaging.requestPermission(alert: true, badge: true, sound: true);
    } catch (_) {
      // Safe no-op on platforms/emulators without Play Services
    }
  }

  static Future<void> syncFcmToken(String uid) async {
    if (!_initialized) return;
    try {
      final token = await FirebaseMessaging.instance.getToken();
      if (token != null && token.isNotEmpty) {
        await FirebaseFirestore.instance.collection('users').doc(uid).set(
          {'fcmToken': token, 'updatedAt': FieldValue.serverTimestamp()},
          SetOptions(merge: true),
        );
      }
    } catch (_) {}
  }

  static FirebaseAuth get auth => FirebaseAuth.instance;
  static FirebaseFirestore get db => FirebaseFirestore.instance;
}

