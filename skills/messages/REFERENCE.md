# OneSignal Messages — Reference

## Channels

### Push notifications

- Mobile (iOS / Android / Huawei / Amazon) and web (Chrome / Firefox / Safari / Edge).
- Requires platform credentials (APNs / FCM / HMS / VAPID for web).
- Only opted-in push Subscriptions receive the send.
- Fields: `headings`, `contents`, `big_picture` (Android) / `ios_attachments` (iOS), `chrome_web_image` / `firefox_image` / `chrome_icon`, `url` (click action), `web_url` / `app_url`, `buttons` (action buttons with Action IDs), `priority`, `ttl`, `collapse_id`, `android_channel_id`.
- Iconography: small icon, large icon, big picture (Android); attachment image (iOS).

### Email

- Requires an authenticated sending domain (SPF + DKIM + DMARC). Unauthenticated mail bounces or lands in spam.
- Only email-opted-in Subscriptions receive sends.
- Fields: `email_subject`, `email_body` (HTML), `email_preview_text`, `email_from_name`, `email_from_address`, `email_reply_to_address`, `email_send_to_unsubscribed` (rarely true), `disable_email_click_tracking`.
- Drag-and-drop editor for visual composition; HTML editor for full control.
- Auto warm-up: ramps sending volume for new domains automatically.
- Suppression list: bounced/complained addresses are auto-suppressed; surface this if a user asks why someone didn't receive a send.

### SMS

- Requires SMS setup (carrier numbers via OneSignal SMS or Twilio integration).
- Requires 10DLC (long code) or toll-free registration for US; unregistered traffic is carrier-blocked.
- Required: STOP/HELP/START keyword opt-out language in the body for US compliance (handled by SMS Consent Keyword Management).
- Only opted-in phone Subscriptions receive sends.
- Fields: `sms_from`, `sms_media_urls` (MMS), `contents` (body, ≤160 chars per segment for SMS).
- MMS = SMS with media. Different cost + supported only on certain carrier numbers.

### In-app messages

- Display inside the mobile app on the next NEW session (app must be in background 30+ s, then re-opened).
- Not opt-in — target all mobile Subscriptions matching the trigger.
- Triggers:
  - **Immediate** — show on next session entry.
  - **Custom event** — show when an SDK event fires.
  - **User attributes** — show when a user matches a segment.
  - **Time of day** / **Day of week** — gated by clock.
  - **Sessions** — show after N sessions.
- **Delivery schedule** — window in which the message can display (e.g. "available for 7 days from creation"). After the window expires, the message stops displaying.
- **Display once per user** by default; toggle to display multiple times.
- IAMs in a Journey display only once per user per Journey, even on re-entry.

## Composing a Send

### From the dashboard

- **Compose Screen**: pick channel, audience, content (or template), delivery options.
- Templates: optionally start from a saved template (one channel per template).

### From the API

- `POST /api/v1/notifications` (the unified Create Message endpoint).
- Required fields: `app_id`, audience (one of: `included_segments`, `include_subscription_ids`, `include_external_user_ids`, `include_email_tokens`, `include_phone_numbers`, etc.), and content (or `template_id`).
- Channel selection: `is_ios` / `is_android` / `is_chrome_web` / etc. for push; `email_subject` + `email_body` for email; `sms_from` + `contents` for SMS.

## Scheduling

| Mode | Description |
|---|---|
| **Send now** (default) | Begins delivery immediately. |
| **Scheduled** (`send_after`) | Send at a specific timestamp. Defaults to the app's timezone unless the user explicitly picked a different one. |
| **Intelligent Delivery** | Per-user optimal time based on engagement history. Best for marketing blasts where exact timing isn't critical. |
| **Per-user time zone** (`delayed_option: "timezone"`) | Send at a wall-clock time local to each Subscription. |
| **Throttling** | Limit messages per second to spread delivery over a window. |

## Frequency Capping

App-level setting that limits the number of push notifications a user can receive in a rolling window. When a send would exceed the cap for a user, the message is **capped** (not sent). Surface "X messages capped" in the summary if relevant.

## A/B Testing

- Split the audience across N variants (typically 2–3).
- Each variant has different content; same audience definition.
- "Send winner": after a sample completes, send the higher-performing variant to the remaining audience automatically.
- Conversion tracking required to determine the winner.

## Conversion Tracking

Define a Custom Event (e.g. `purchase_completed`) and link it to the campaign. OneSignal attributes conversions back to messages the user received within the attribution window.

- Recommend conversion tracking for any marketing campaign.
- Skip for transactional messages (OTPs, receipts) — they're not optimization targets.

## Per-Channel Compliance

| Channel | Compliance requirement |
|---|---|
| Email | Authenticated sending domain (SPF / DKIM / DMARC), unsubscribe link, CAN-SPAM compliance for US. |
| SMS | 10DLC or toll-free registration for US, opt-in collection, STOP/HELP keyword handling. |
| Push | Granted notification permission (iOS, web — explicit; Android — implicit on install for older OS, explicit prompt on Android 13+). |
| In-app | None (in-app aren't opt-in messages). |

## Analytics

Per-send reports include:

- **Push**: sent / delivered / confirmed / clicked / failed / unsubscribed / capped + CTR.
- **Email**: sent / delivered / opens / clicks / bounced / failed / spam reports / unsubscribed + CTR + CTOR.
- **SMS**: sent / delivered / failed.
- **In-app**: impressions / clicks + CTR.

Report retention follows plan; export via dashboard or `View Notification` API.

## Test Sends

- Mark Subscriptions as **Test Users** in their profile.
- Compose with audience = "Test Users" segment.
- Recommended before any large blast.
- Use `validate_only: true` on the API for dry-run validation without sending.

## API Endpoints

- `Create Message` (`POST /api/v1/notifications`)
- `View Message` / `View Messages` (one or list)
- `Cancel Scheduled Message` (works only before delivery starts)
- `Get Notification History` (per-Subscription delivery records)
