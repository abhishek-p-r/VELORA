import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import '../models/app_user.dart';
import '../models/dealer_profile.dart';
import '../services/firebase_service.dart';

class AuthProvider extends ChangeNotifier {
  AppUser? _user;
  DealerProfile? _dealerProfile;
  bool _loading = false;
  String? _error;

  AppUser? get user => _user;
  DealerProfile? get dealerProfile => _dealerProfile;
  bool get isLoading => _loading;
  String? get error => _error;
  bool get isSignedIn => _user != null;
  bool get isDealer => _user?.role == 'dealer';
  bool get isApprovedDealer => isDealer && (_dealerProfile?.isApproved == true);

  AuthProvider() {
    if (FirebaseService.isReady) {
      FirebaseService.auth.authStateChanges().listen(_onAuthChanged);
    }
  }

  Future<void> _onAuthChanged(User? fbUser) async {
    if (fbUser == null) {
      _user = null;
      _dealerProfile = null;
      notifyListeners();
      return;
    }
    await refreshProfile(fbUser.uid);
    await FirebaseService.syncFcmToken(fbUser.uid);
  }

  Future<void> refreshProfile(String uid) async {
    if (!FirebaseService.isReady) return;
    try {
      final userSnap = await FirebaseService.db.collection('users').doc(uid).get();
      if (userSnap.exists) {
        _user = AppUser.fromMap(userSnap.data()!);
        if (_user!.role == 'dealer') {
          final dealerSnap = await FirebaseService.db.collection('dealers').doc(uid).get();
          _dealerProfile = dealerSnap.exists ? DealerProfile.fromMap(dealerSnap.data()!) : null;
        } else {
          _dealerProfile = null;
        }
      }
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    }
  }

  Future<bool> login({required String email, required String password}) async {
    if (!FirebaseService.isReady) {
      _error = 'Firebase is not configured. Add google-services.json or --dart-define keys.';
      notifyListeners();
      return false;
    }
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      final cred = await FirebaseService.auth.signInWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      if (cred.user != null) {
        await refreshProfile(cred.user!.uid);
        await FirebaseService.syncFcmToken(cred.user!.uid);
      }
      return true;
    } on FirebaseAuthException catch (e) {
      _error = e.message ?? 'Login failed.';
      return false;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<bool> registerCustomer({
    required String name,
    required String email,
    required String phone,
    required String password,
  }) async {
    return _registerAccount(
      name: name,
      email: email,
      phone: phone,
      password: password,
      role: 'customer',
    );
  }

  Future<bool> registerDealer({
    required String ownerName,
    required String businessName,
    required String gstNumber,
    required String city,
    required String state,
    required String email,
    required String phone,
    required String password,
  }) async {
    return _registerAccount(
      name: ownerName,
      email: email,
      phone: phone,
      password: password,
      role: 'dealer',
      dealerData: {
        'businessName': businessName.trim(),
        'ownerName': ownerName.trim(),
        'gstNumber': gstNumber.trim().toUpperCase(),
        'city': city.trim(),
        'state': state.trim(),
      },
    );
  }

  Future<bool> _registerAccount({
    required String name,
    required String email,
    required String phone,
    required String password,
    required String role,
    Map<String, dynamic>? dealerData,
  }) async {
    if (!FirebaseService.isReady) {
      _error = 'Firebase is not configured. Add google-services.json or --dart-define keys.';
      notifyListeners();
      return false;
    }
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final cred = await FirebaseService.auth.createUserWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      final uid = cred.user!.uid;
      final now = FieldValue.serverTimestamp();

      await FirebaseService.db.collection('users').doc(uid).set({
        'uid': uid,
        'name': name.trim(),
        'email': email.trim(),
        'phone': phone.trim(),
        'role': role,
        'isActive': true,
        'createdAt': now,
        'updatedAt': now,
      });

      if (role == 'dealer' && dealerData != null) {
        await FirebaseService.db.collection('dealers').doc(uid).set({
          'uid': uid,
          ...dealerData,
          'email': email.trim(),
          'phone': phone.trim(),
          'status': 'pending',
          'createdAt': now,
          'updatedAt': now,
        });
      }

      await refreshProfile(uid);
      return true;
    } on FirebaseAuthException catch (e) {
      _error = e.message ?? 'Registration failed.';
      return false;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<bool> sendPasswordReset(String email) async {
    if (!FirebaseService.isReady) {
      _error = 'Firebase is not configured.';
      notifyListeners();
      return false;
    }
    try {
      await FirebaseService.auth.sendPasswordResetEmail(email: email.trim());
      return true;
    } on FirebaseAuthException catch (e) {
      _error = e.message ?? 'Could not send reset email.';
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    if (FirebaseService.isReady) {
      await FirebaseService.auth.signOut();
    }
    _user = null;
    _dealerProfile = null;
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}

