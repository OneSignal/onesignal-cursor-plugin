# OneSignal Segments — Reference

Detailed product rules. Read when verifying a fact before summarizing.

## Filter Catalog

| Filter | What it checks |
|---|---|
| **First session** | Date/time the Subscription was created. |
| **Last session** | Date/time the Subscription last opened the app/site. |
| **Session count** | Total times the Subscription has opened the app/site. |
| **Usage duration** | Total seconds the Subscription had the app/site open. |
| **Language** | The user's preferred language (device/browser detected). |
| **App version** | Pulled from Android `versionCode` / iOS `CFBundleShortVersionString`. Combine with **Device type** to filter different app versions per platform. |
| **Device type** | iOS, Android, Web Push, Email, SMS, etc. |
| **User tag** | Custom tags set via SDK or API. Filter on key + optional value + operator (`is`, `is not`, `exists`, `does not exist`, `<`, `>`, `time elapsed`). |
| **Location** | Radius from coordinates (lat/long, ≥1 m precision, up to 2 decimal places). Requires SDK location permission. |
| **Country** | Last IP geolocation (ISO 3166-2 country code). |
| **Test users** | Users marked as Test Users in the dashboard. |
| **Message event** | Push/email/SMS events: clicked, delivered, failed, etc. See "Message event filters" below. |
| **Custom event** | A custom event was sent to OneSignal. **Early Access**; see limitations below. |

## AND vs OR Logic

- AND is the default. Combine multiple filters; all must match for a Subscription to be included.
- OR must be explicit. Use when matching ANY of multiple conditions ("inactive 7+ days OR new in last 3 days").
- If no filters are added, the Segment defaults to **every user of the app** — almost always not what you want.

### Patterns

- **AND example**: "Active in last 30 days" AND "≥3 total sessions" — both required.
- **OR example**: "Last session > 7 days ago" OR "Subscription created in last 3 days" — either qualifies.

## Message Event Filters

Filter on push, email, or SMS events:

- **Push**: `clicked`, `delivered`, `received`, `failed`, `unsubscribed`, `confirmed`, etc.
- **Email**: `clicked`, `opened`, `delivered`, `bounced`, `reported_spam`, `unsubscribed`, `failed`.
- **SMS**: `delivered`, `failed`.

The filter can be scoped to a specific message or template, or to "any message of this channel". Combine with a time window for "engaged in the last N days" patterns.

Channel-engagement filters are useless if the channel has never delivered messages — always check that the channel is set up before recommending one.

## Custom Event Segmentation (Early Access)

Currently **gated behind support enrollment**. To request access, users email `support@onesignal.com` with their company name and OneSignal App ID(s).

Limitations to call out:

- **Not supported with Email Warm-Up or A/B tests.**
- **Cannot power Journey entry rules.** (For event-driven Journeys, use a Custom Event entry rule directly.)
- **Cannot be combined with other segment filters.** (You can only filter by the event itself, no AND with subscription attributes.)
- **Time-based filters reference when the event was RECEIVED by OneSignal**, not when it originally occurred. For historical imports where original time matters, store the event time as a Unix timestamp in a Tag and use the tag filter's "Time Elapsed" operator instead.

## Targeting Behavior by Channel

| Channel | Who actually receives |
|---|---|
| Push | Only opted-in (subscribed) push Subscriptions in the Segment. |
| Email | Only opted-in email Subscriptions. |
| SMS | Only opted-in phone Subscriptions. Plus 10DLC / toll-free registration must be complete for US sending. |
| In-app | All mobile Subscriptions in the Segment, regardless of opt-in status (in-app messages aren't an opt-in channel). |

The Segment editor shows BOTH subscribed and unsubscribed counts for transparency, but only subscribed Subscriptions receive a push/email/SMS send.

When used in a Journey, the Segment is evaluated at the Subscription level but the matching **Users** enter the Journey. All of the user's Subscriptions then become eligible to receive Journey messages on whichever channel they're opted into.

## Public Create Segment API

The public API supports a fixed set of filter kinds: `tag`, `last_session`, `first_session`, `session_count`, `session_time`, `language`, `app_version`, `location`, `country`. Dashboard-created Segments using **message-event** or **Custom Event** filters may not be fully supported by `Create Segment` / `Update Segment` API endpoints. Recommend the dashboard for those cases.

## Audience Counts

- Counts include subscribed AND unsubscribed Subscriptions for transparency.
- Counts may be **exact** or **estimated** depending on Segment complexity / app size. Label estimates as such in the summary.
- User-based Segment counts may not be available in all UI contexts.

## Naming and Hygiene

- Use descriptive names ("Engaged Email Users — 7d") so the team can find them later. Avoid "Segment 3".
- Avoid PII in tag values used as filter criteria.
- For multi-condition Segments where the user's wording is ambiguous between AND and OR, ask explicitly.

## CSV Import vs Segment

CSV imports add Subscriptions to your audience and optionally tag them; they're not Segments. Once imported, you can build a Segment whose filter matches the import-applied tag.
