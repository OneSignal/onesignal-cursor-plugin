# OneSignal Mobile SDK — Reference

## The Two-Part Setup Model

Every mobile push integration has two independent parts. Both required for delivery.

### Part 1 — Platform credentials (in OneSignal dashboard)

| Platform | Required credentials | Where in dashboard |
|---|---|---|
| **iOS (APNs)** | p8 auth key (recommended) OR p12 certificate; Team ID; Key ID; Bundle ID | Settings → Platforms → Apple iOS |
| **Android (FCM)** | Firebase service account JSON (FCM v1) | Settings → Platforms → Google Android |
| **Huawei (HMS)** | App ID, App Secret from Huawei AppGallery Connect | Settings → Platforms → Huawei |
| **Amazon (ADM)** | Client ID, Client Secret from Amazon Developer Console | Settings → Platforms → Amazon Fire |

### Part 2 — SDK integration (in app code)

| Platform | Package | Init API |
|---|---|---|
| **Android native** | `com.onesignal:OneSignal:5.x` (Gradle) | `OneSignal.initWithContext(this, "YOUR_APP_ID")` in Application class |
| **iOS native** | OneSignal-XCFramework via SPM or CocoaPods | `OneSignal.initialize("YOUR_APP_ID", withLaunchOptions: launchOptions)` in AppDelegate |
| **React Native** | `react-native-onesignal` | `OneSignal.initialize("YOUR_APP_ID")` in App.tsx |
| **Expo** | `onesignal-expo-plugin` + `react-native-onesignal` | Configured via app.json plugin entry; same init API |
| **Flutter** | `onesignal_flutter` | `OneSignal.initialize("YOUR_APP_ID")` in main.dart |
| **Unity** | OneSignal Unity SDK from Asset Store | `OneSignal.Initialize("YOUR_APP_ID")` |
| **.NET MAUI** | `OneSignalSDK.DotNet` | `OneSignal.Initialize("YOUR_APP_ID")` |
| **Cordova / Ionic Cordova** | `onesignal-cordova-plugin` | `OneSignal.initialize("YOUR_APP_ID")` |
| **Capacitor / Ionic Capacitor** | `onesignal-cordova-plugin` (yes — Capacitor uses the Cordova plugin) | `OneSignal.initialize("YOUR_APP_ID")` |
| **FlutterFlow** | OneSignal Custom Action | Configured in FlutterFlow project settings |
| **Median.co** | Native plugin in Median dashboard | Configured in Median app settings |

## OneSignal App ID

A 36-char UUID. Find it in **Dashboard → Settings → Keys & IDs**. A single OneSignal app supports multiple platforms — don't create separate apps for iOS and Android.

## Permission Prompting

Notification permission must be granted by the user before push can deliver:

- **iOS**: explicit prompt required since iOS 8. Best practice: show a soft pre-prompt (in-app message) first; only show the OS prompt if the user accepts the soft prompt. The OS prompt can only be displayed ONCE per app version per user.
- **Android 13+**: explicit prompt required (`POST_NOTIFICATIONS` runtime permission). Older Android grants notifications implicitly on install.
- **Web**: explicit prompt with a domain-level permission. Soft pre-prompt strongly recommended.

API:
- iOS: `OneSignal.Notifications.requestPermission(true) { accepted in ... }`
- Android: `OneSignal.Notifications.requestPermission(true) { accepted -> ... }`
- RN/Flutter: `OneSignal.Notifications.requestPermission(true)`

## External ID (User Identification)

Recommended: assign an External ID via `OneSignal.login(externalId)` after the user authenticates in your app. Without External ID, each device/email/phone is treated as a separate user — leading to fragmented profiles and duplicate Journey messages.

```
OneSignal.login("user_abc")
OneSignal.User.addEmail("user@example.com")
OneSignal.User.addSms("+15551234567")
```

## iOS-Specific Setup

### Capabilities (Xcode → Signing & Capabilities)

- ✅ **Push Notifications**
- ✅ **Background Modes → Remote notifications**

### Notification Service Extension (NSE)

Required for:
- Rich push (images, attachments)
- Confirmed delivery
- Mutable content (for in-app processing of payloads)
- Badge count management

Setup: New target → "Notification Service Extension" → add OneSignalExtension framework → fill in `NotificationService` per the OneSignal iOS SDK docs.

### App Group

Required for the NSE to share data with the main app (badge counts, confirmed delivery). Create an App Group in your developer account and enable it in BOTH the main app target and the NSE target.

### Provisioning

Push entitlement must be enabled on the App ID in your Apple Developer account, and the provisioning profile must include push.

### Test target

iOS push **requires a physical device** for end-to-end testing. The simulator can receive simulated payloads via Xcode but doesn't register with APNs the way a real device does.

## Android-Specific Setup

### FCM v1 (current)

Use a Firebase service account JSON file. The legacy Server Key approach is deprecated.

### Google Play Services

The test device must have Google Play Services installed (most stock Android devices, all Google-flavor emulators). FCM doesn't work on devices without it.

### Notification Channels (Android 8+)

OneSignal SDK creates a default notification channel automatically. For multiple categories (alerts, marketing, etc.), define your own channels via `OneSignal.Notifications.setNotificationChannel(...)`.

## Huawei-Specific Setup

For devices without Google Play Services (Huawei post-2019, some other markets), use HMS:

- Configure HMS credentials in the Huawei platform settings.
- Use the Huawei Android SDK (separate package).

## Live Activities (iOS only)

Requirements:
- iOS 16.1+
- ActivityKit setup in your app
- OneSignal SDK ≥ 5.0
- Push token type: live activities are a separate APNs token

Setup involves declaring the activity attributes, registering them with OneSignal, and updating from your backend via the Live Activity-specific OneSignal API.

## Diagnostic Order — "Push Isn't Delivering"

Walk this checklist in order BEFORE reading SDK code or logs:

1. **Credentials configured?** — Settings → Platforms → relevant platform shows green / configured.
2. **SDK initialized?** — `OneSignal.initWithContext(...)` / `OneSignal.initialize(...)` is called early in app lifecycle (before any other OneSignal API call).
3. **Subscription created with token?** — Inspect the user in OneSignal's user view; their Subscriptions list should show a push Subscription with a token (not "Pending").
4. **Permission granted?** — User's Subscription `notification_types` field shows enabled state.
5. **Test target valid?** — iOS: physical device, not simulator. Android: device with Google Play Services.
6. **App in background or terminated?** — Some apps mishandle foreground push (foreground push doesn't appear in the notification tray by default; it goes to the app's foreground handler).
7. ONLY THEN read SDK code, logs, and APNs/FCM error messages.

## What Works Without the SDK

You can use these REST API operations without an SDK:
- Create / update / delete users.
- Create / update / delete Subscriptions (you provide push tokens manually).
- Send messages (push, email, SMS).
- Create Templates and Segments.

You **cannot** without the SDK:
- Receive push on a mobile device (the SDK manages the token registration with the OS).
- Display in-app messages.
- Use Live Activities.
- Track Custom Events from the client.

## SDK Versions

Refer to the OneSignal SDK Releases page (`docs/en/sdk-releases`) for current versions per platform. Pin to a specific version in production; bump deliberately during testing.

## Common Failure Modes

| Symptom | Likely cause |
|---|---|
| "Push works on Android but not iOS" | APNs credentials missing/expired, NSE/App Group not set up for rich push, testing on simulator. |
| "Push works on iOS but rich images don't" | Notification Service Extension not configured. |
| "Confirmed delivery shows 0" | App Group not configured (NSE can't write back to main app). |
| "iOS badge count wrong" | App Group not configured, badge management not enabled in NSE. |
| "Token registration silently fails on Android" | Google Play Services missing on test device, FCM credentials wrong. |
| "Push works on launch but not after backgrounding" | Foreground handler eating the notification — check OneSignal foreground handling docs. |
| "All users receive duplicate messages" | Either External ID not set (multiple users per person), or same Custom Event firing from SDK + backend without `idempotency_key`. |
| "In-app messages aren't showing" | Triggers not met, app already in foreground (IAMs need a NEW session — 30+ s background then re-open), or display schedule expired. |
