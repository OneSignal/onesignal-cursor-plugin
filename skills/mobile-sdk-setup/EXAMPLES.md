# OneSignal Mobile SDK — Reasoning Examples

## 1. Vague request

User: "Set up the mobile SDK."

- Specified: nothing.
- Decision: platform is the FIRST decisive question. Ask 1 single-select (Android / iOS / RN / Flutter / Unity / type your answer). Don't ask stage or feature goal yet — those depend on platform.

## 2. iOS first-time setup, fully scoped

User: "Set up OneSignal for iOS push in my brand-new SwiftUI app."

- Specified: platform (iOS), stage (install, since "new app"), context (SwiftUI).
- Tools: `get_platform_settings` to check if APNs credentials are already configured.
- Decision: NO AskUserQuestion. Walk the canonical setup: (1) APNs credentials in dashboard (p8 path), (2) add SPM dependency, (3) `OneSignal.initialize("APP_ID", withLaunchOptions: launchOptions)` in App init, (4) Push Notifications + Background Modes capabilities, (5) defer permission prompt; show a soft pre-prompt first. Surface that physical device is required for testing.

## 3. Android FCM debugging

User: "I installed the Android SDK but no notifications arrive."

- Tools: `get_platform_settings` to check FCM credentials.
- Diagnostic order: credentials → SDK init → token registration → permission → device with Google Play Services.
- Decision: 1 AskUserQuestion call with 1 question — single-select on diagnostic state ("FCM credentials configured? / SDK init called? / Subscription has a token in OneSignal user view? / Permission granted on device? / Test device has Google Play Services? / I don't know — walk me through"). Skip code review until diagnostic state is clear.

## 4. React Native ambiguity

User: "Set up OneSignal in React Native."

- Specified: framework (RN).
- Ambiguous: bare RN vs Expo, stage.
- Decision: 1 single-select on bare-vs-Expo. Different install paths. Don't bundle stage; depends on the answer.

## 5. iOS rich push not working

User: "Push delivers but the image attachment doesn't show on iOS."

- Diagnosis path: Notification Service Extension not configured.
- Decision: explain NSE setup (new target → Notification Service Extension → add OneSignalExtension framework → fill in NotificationService per docs). Also explain App Group for confirmed delivery + badges. NO AskUserQuestion needed unless they want to walk through it together.

## 6. In-app messages not showing

User: "I created an in-app message in the dashboard but it's not appearing in my app."

- Diagnosis: almost always one of:
  1. App already in foreground (IAMs need a NEW session — 30+ s background then re-open).
  2. Trigger not met (custom event hasn't fired, segment doesn't match).
  3. Delivery schedule expired.
- Decision: 1 single-select on which suspect to check first. Surface the new-session rule prominently — it's the #1 surprise.

## 7. "Push works on Android but not iOS"

User: "Same SDK, same App ID, push works on my Android device but iOS gets nothing."

- Diagnosis order specific to this asymmetry:
  1. APNs credentials configured (and not expired)?
  2. iOS testing on physical device (not simulator)?
  3. iOS app has Push Notifications + Background Modes capabilities?
  4. Provisioning profile includes push entitlement?
- Decision: 1 single-select on which to check first. Surface that simulator can't receive APNs push (most common iOS-specific surprise).

## 8. Live Activities

User: "How do I add Live Activities support?"

- Tools: confirm SDK ≥ 5.0 in their app.
- Constraints: iOS 16.1+, ActivityKit setup, separate APNs token for Live Activities.
- Decision: walk the Live Activities setup at a high level (define ActivityAttributes, register with OneSignal SDK, update from backend via Live Activity API). Skip AskUserQuestion unless their app architecture forces a fork.

## 9. "Do I need the SDK at all?"

User: "Can I just use the REST API and skip the SDK?"

- Decision: explain what works without SDK (CRUD on users, subscriptions, sends; templates and segments) and what doesn't (push delivery to mobile devices, in-app messages, Live Activities, client-side custom events). The SDK manages the OS-level push token, which the API can't do for you.
- Surface: backend-only sends to existing Subscriptions work fine via API; you just need the SDK to BUILD up that Subscription's token in the first place.

## 10. Switching from another ESP

User: "Migrating from Firebase Cloud Messaging — how do I add OneSignal?"

- Decision: explain the migration path: keep both SDKs running briefly (FCM still receives the token; OneSignal SDK registers it with OneSignal). Use the OneSignal SDK as the primary going forward. Reference the Migrating to OneSignal docs for ESP-specific data export. NO AskUserQuestion — give the recipe, offer to walk through.

## 11. Asking for credentials in chat

User: "Here's my p8 file content — can you set up APNs for me?"

- Hard rule: never accept secrets / API keys / p8 / p12 / private credentials in chat.
- Decision: stop. Direct the user to upload the p8 directly via the dashboard (Settings → Platforms → Apple iOS → Upload p8). Offer to walk them through the dashboard fields (Key ID, Team ID, Bundle ID) but never the key contents.
