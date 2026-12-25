# Califnco AquaPure — Flutter Android Mobile App

## Setup & APK Build Instructions

1. **Install Flutter SDK** (3.24+ / Dart 3.4+) and Android Studio / Android SDK Platform Tools.
2. **Initialize Android platform wrapper** (if opening outside an existing IDE project):
   ```bash
   cd califnco-aquapure/mobile_app
   flutter create --org com.califnco --project-name califnco_aquapure .
   ```
   *(This generates `android/` Gradle wrapper files while preserving `lib/`, `pubspec.yaml`, and `assets/`.)*
3. **Connect Firebase**:
   - Place `google-services.json` from Firebase Console inside `mobile_app/android/app/google-services.json`, OR run:
     ```bash
     flutterfire configure
     ```
   - Ensure `AndroidManifest.xml` permissions (`INTERNET`, `ACCESS_FINE_LOCATION`, `POST_NOTIFICATIONS`) are retained.
4. **Install dependencies**:
   ```bash
   flutter pub get
   ```
5. **Run on Android Emulator or Physical Device**:
   ```bash
   flutter run --dart-define=BACKEND_API_URL=http://10.0.2.2:4000 --dart-define=RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   ```
6. **Build Release APK**:
   ```bash
   flutter build apk --release --dart-define=BACKEND_API_URL=https://your-api.vercel.app --dart-define=RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   ```
   Output APK path: `build/app/outputs/flutter-apk/app-release.apk`.
