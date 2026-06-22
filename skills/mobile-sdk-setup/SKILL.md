---
name: onesignal-mobile-sdk-setup
description: Use this skill when the user wants to set up, integrate, troubleshoot, or pick a OneSignal mobile SDK for Android, iOS, Huawei, React Native, Expo, Flutter, Unity, .NET MAUI, Cordova, Ionic, Capacitor, FlutterFlow, or Median.co. Triggers on "set up the mobile SDK", "install OneSignal in my [iOS / Android / RN / Flutter / Unity] app", "configure APNs / FCM / HMS", "where do I find my App ID", "push isn't delivering after SDK install", "do I need the SDK", or any mobile push integration question.
---

# OneSignal Mobile SDK Setup Skill

## Purpose

Help the agent guide users through OneSignal mobile SDK integration, initialization, and troubleshooting for push notifications, in-app messages, and Live Activities.

This is a reasoning guide, not a script.

## When to Use

Trigger phrases: "set up the mobile SDK", "install OneSignal in my [platform] app", "configure APNs / FCM / HMS", "where's my App ID", "push isn't delivering", "rich push isn't working", "in-app messages aren't showing on iOS", "do I need the SDK", "what works without the SDK", "set up Live Activities", "switch from [other ESP] to OneSignal".

Lookalike intents that should NOT trigger this skill:
- Web SDK setup (browser push) — different skill / docs.
- Email or SMS setup — those are channel-level setups, not SDK.
- Sending a push (assuming setup is done) — use `messages` skill.

## Key Concepts

Mobile push setup is **two parts** — both required for delivery:

1. **Platform credentials in OneSignal** — APNs (iOS), FCM (Android), HMS (Huawei), ADM (Amazon Fire). Configured once per app per platform in the dashboard.
2. **SDK integration in the app** — install the SDK package, initialize with the OneSignal App ID, request permission deliberately.

The two parts are independent. SDK code can compile and the app can ship while push silently fails because credentials are missing — and vice versa. Always reason about which side a problem lives on before suggesting fixes.

The OneSignal **App ID** is a 36-char UUID found in **Dashboard → Settings → Keys & IDs**. A single OneSignal app can support multiple platforms — no need to duplicate apps per platform.

For per-platform install steps, init APIs, Notification Service Extension setup, App Group configuration, ADM/HMS specifics, and the diagnostic order for troubleshooting, read `REFERENCE.md`.

## Decisions That Shape the Setup Path

Each dimension has a priority tag:

1. **Platform / framework** *(Critical)* — Android native, iOS native, Huawei, RN, Expo, Flutter, Unity, .NET MAUI, Cordova/Ionic, Capacitor, FlutterFlow, Median.co. Different SDKs, different gotchas.
2. **Setup stage** *(Critical)* — configuring credentials, installing the SDK package, initializing in code, testing delivery, troubleshooting. Each stage has different prerequisites.
3. **Feature goal** *(Often defaultable to "push first")* — push only / in-app messages / Live Activities (iOS only) / the full mobile feature set. Only matters once push is working.
4. **App state** *(Often defaultable)* — new OneSignal app vs existing; greenfield codebase vs established; physical device vs simulator (matters a lot for iOS push).
5. **Diagnostic context** *(Critical for troubleshooting)* — what they tried, what they see, platform-specific symptoms (token registered? credentials configured? Google Play Services on the test device?).

## Before Asking — Ground in Tools

- Check `get_platform_settings` to see what credentials are already configured. Skip the "do you have credentials set up?" question if you can see they do.
- For "App ID" questions, retrieve it from the app context if available rather than telling the user where to look.
- For "push isn't delivering" diagnostics, follow the order in `REFERENCE.md` — credentials → SDK init → subscription with token → permission granted → test target type.

## How to Reason About Questions

1. Identify what's specified / inferable from the user's prompt and the page context (route may name the platform).
2. Pick the SINGLE most decisive open dimension. Setup is sequential — don't ask about feature goals when the user is still on credentials.
3. For troubleshooting, walk the diagnostic order; ask before suggesting code changes.
4. If platform AND stage are both clear from the prompt, skip AskUserQuestion and just give the instruction.

## Ambiguity to Watch For

- **"Mobile SDK"** without platform — always clarify platform / framework first.
- **"Push isn't working"** — split into delivery (credentials, token registration, permission) vs presentation (notification appearance, action handling). Ask about symptoms before code.
- **"React Native"** — clarify bare RN vs Expo. Different install paths.
- **"Flutter"** — on iOS, Swift Package Manager support sometimes requires opt-in.
- **"In-app messages aren't showing"** — almost always a session / trigger issue, not a credentials issue.
- **"Live Activities"** — iOS-only, requires SDK + iOS 16.1+ + ActivityKit setup.
- **"Just use the API"** — possible for some operations but NOT for push delivery to mobile devices, in-app messages, or Live Activities.

## Defaults & Best Practices

Apply silently and surface as assumptions:

- For "set up the mobile SDK" without context, recommend the canonical two-part setup order: credentials → SDK install → SDK init → permission prompt → test send.
- For iOS push testing: **physical device required** for actual delivery (simulator can't receive APNs pushes from production-style flows).
- For Android push: **Google Play Services required** on the test device (most stock Android, all Google-flavor emulators).
- Default permission prompting strategy: defer the OS prompt; use a soft pre-prompt or in-app message to ask first. The OS prompt can only be shown once per app version per user.
- Always recommend setting **External ID** via `OneSignal.login(externalId)` so user records unify across devices.
- Recommend verbose logging during integration; turn it off for production.

For full per-platform install steps, init APIs, NSE/App Group setup, Live Activities, and diagnostic recipes, read `REFERENCE.md`. For full reasoning traces, read `EXAMPLES.md`.

## Summary and Approval

This skill is primarily instructional and diagnostic — most setup guidance doesn't need approval.

Require explicit user approval before any **write action**:
- Changing app/platform settings.
- Creating or updating credentials.
- Modifying project files in a connected repo.
- Applying generated code directly.

Before any write action, summarize what will change, where, why, and what to test afterward.

**Never ask the user for secrets, API keys, p8 keys, p12 certificates, or private credentials in chat.** Direct them to upload via the dashboard.

## Anti-Patterns

Avoid:

- Giving generic SDK advice before identifying the platform.
- Debugging SDK code before confirming credentials are configured.
- Telling the user "push will deliver" before APNs / FCM / HMS credentials are confirmed.
- Claiming in-app messages or Live Activities can be delivered by REST API alone — they need the SDK.
- Inventing SDK methods or setup paths not in OneSignal docs.
- Asking the user to paste secrets, API keys, p8, p12, or private credentials.
- Bundling unrelated questions (asking feature goal during credentials setup).
- Reproducing this skill's example wording verbatim — derive your own from the user's prompt.

## Supporting Files

- `REFERENCE.md` — per-platform install + init APIs, Notification Service Extension setup, App Group config for confirmed delivery + badges, Huawei/Amazon specifics, Live Activities, the canonical diagnostic order for "push isn't delivering".
- `EXAMPLES.md` — worked traces (vague request, iOS first-time setup, Android FCM debugging, RN bare vs Expo, Live Activities, in-app messages not showing, "push works on Android but not iOS").
