# AwesomeProject

A React Native (Android) app with Firebase authentication, tasks, a product store with a cart, address management and crash reporting.

## Features

- **Authentication:** sign up, log in, password reset and log out (Firebase Auth)
- **Tasks:** add, edit, delete and track status, synced with Cloud Firestore
- **Products:** list from [DummyJSON](https://dummyjson.com/products), product details, loading and error states
- **Cart:** Context API, saved per user on the device with AsyncStorage
- **Addresses:** map pin selection, reverse geocoding, form validation, multiple and default addresses
- **Location:** save your current position and view it on a map
- **Push notifications:** Firebase Cloud Messaging
- **Deep linking:** `awesomeproject://` links to tabs and products
- **Error handling:** error boundary with Crashlytics and Sentry
- **Other:** AppState detection and a reusable `useFetch` hook

## Tech stack

React Native 0.88, React 19, React Navigation, React Native Firebase, Sentry, Leaflet with OpenStreetMap.

## Prerequisites

- Node.js (a version supported by React Native 0.88)
- JDK and Android Studio with the Android SDK
- A Firebase project
- A Sentry project

## Setup

```bash
git clone https://github.com/YOUR_USERNAME/AwesomeProject.git
cd AwesomeProject
npm install
```

1. **Firebase:** add an Android app with package name `com.awesomeproject`, then put `google-services.json` in `android/app/`.
2. Enable **Email/Password** sign-in, **Firestore**, **Cloud Messaging** and **Crashlytics**.
3. Publish these Firestore rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /tasks/{taskId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /addresses/{addressId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

4. **Sentry:** add your DSN in `index.js` and `sentry.options.json`.
5. **OpenStreetMap:** set your app name and contact email in the `APP_ID` constants.

## Run

```bash
npx react-native start
npx react-native run-android
```

## Release APK

Create a signing keystore in `android/app/` and set `MYAPP_STORE_PASSWORD` and `MYAPP_KEY_PASSWORD` in your user-level `~/.gradle/gradle.properties`.

```bash
cd android
./gradlew assembleRelease
```

On Windows use `.\gradlew`. The APK is created at `android/app/build/outputs/apk/release/`.

## Deep links

```bash
adb shell am start -W -a android.intent.action.VIEW -d "awesomeproject://product/5" com.awesomeproject
```

Other links: `home`, `tasks`, `cart`, `profile`. You must be logged in.

## Notes

- Set `SHOW_CRASH_TESTS = false` in `CrashTest.js` before a public release.
- The public OpenStreetMap services are for light use only. See the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).
- The app collects email, location, addresses and crash data.
- iOS has not been set up.
