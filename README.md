# Enigma Track

Cross-platform Expo React Native (TypeScript) fleet & GPS vehicle tracking application targeting Android first and iOS from the exact same codebase.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure Google Maps API Keys in `app.json`:
   - **Android**: Replace `"YOUR_ANDROID_GOOGLE_MAPS_API_KEY"` under `expo.android.config.googleMaps.apiKey`.
   - **iOS**: Replace `"YOUR_IOS_GOOGLE_MAPS_API_KEY"` under `expo.ios.config.googleMapsApiKey`.

3. Run the app:
   ```bash
   npx expo start
   ```
   Press `a` for Android or `i` for iOS. For custom native builds with Google Maps:
   ```bash
   npx expo run:android
   npx expo run:ios
   ```
# Enigma-Track
# Enigma-Track
