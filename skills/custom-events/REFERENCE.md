# OneSignal Custom Events — Reference

## Event Structure

| Field | Type | Notes |
|---|---|---|
| `name` | string (required) | snake_case, past-tense, ≤128 chars. |
| `properties` | object | Optional event-specific data. Used for personalization, Journey filters, segmentation. |
| `external_id` | string | User identifier. Required for the API; the SDK derives it from `OneSignal.login(...)`. |
| `onesignal_id` | string | Alternative to `external_id`. |
| `timestamp` | string (ISO 8601) | When the event occurred. Defaults to ingest time. Use this for backfill. |
| `idempotency_key` | string (UUID) | Prevents duplicate processing on retry. Recommended for backend sources. |

**Hard limits:**
- Per-event payload: 2024 bytes.
- Per-request payload (batched events): 1 MB.

## Sending Events — API

```
POST /api/v1/apps/{app_id}/users/by/{alias_label}/{alias_id}/events
```

Or batch via the dedicated `Create Custom Events` endpoint:

```json
{
  "events": [
    {
      "name": "purchase_completed",
      "properties": {
        "order_id": "ord_12345",
        "total": 49.99,
        "currency": "USD",
        "item_count": 3
      },
      "external_id": "user_abc",
      "timestamp": "2026-05-12T19:09:32.263Z",
      "idempotency_key": "uuid-v4-here"
    }
  ]
}
```

## Sending Events — SDK

### iOS / Android / cross-platform

```swift
OneSignal.User.trackEvent(
  "purchase_completed",
  properties: [
    "order_id": "ord_12345",
    "total": 49.99,
    "currency": "USD"
  ]
)
```

```kotlin
OneSignal.User.trackEvent(
  "purchase_completed",
  mapOf("order_id" to "ord_12345", "total" to 49.99)
)
```

```typescript
OneSignal.User.trackEvent("purchase_completed", {
  order_id: "ord_12345",
  total: 49.99,
});
```

The SDK requires the user to be **logged in** (`OneSignal.login(externalId)`) before events can be associated with the right user.

## Verifying Events Are Received

**Dashboard: Data > Custom Events**

- **Event List** tab — overview by event name: total ingested, most recent payload, source breakdown (SDK / API / integration), last occurrence timestamp.
- **Event Activity** tab — live feed of the most recent ingested events; filter by event name, source, or `external_id`. **Doesn't auto-refresh** — manual refresh required.
- **Event detail view** — Source Breakdown (events by source), Activities (last 10 events with full JSON), Usage (which Journeys and Segments reference this event).

**Latency:** Events appear on the Custom Events page **instantly** but can take up to 5 minutes to appear in a user's profile timeline.

## Using Events Downstream

### Trigger Journey entry

Set a Journey's entry rule to "Custom Event = `<event_name>`". Optionally filter by event property (e.g. only trigger if `plan = "pro"`).

### Continue a Journey (Wait Until)

A Wait Until step can hold users until a Custom Event occurs. Define an expiration window so users don't sit forever; set a fallback branch for non-occurrence.

### Exit a Journey

Set an exit rule to "Custom Event = `<event_name>`". Using the **same event name** for entry AND exit produces "restart with fresh data" semantics — standard for abandoned-cart flows.

### Personalize messages

In Liquid templates inside Journeys:

```liquid
Thanks for purchasing {{ journey.first_event.properties.item }}!
Your order total: ${{ journey.first_event.properties.total | round: 2 }}
```

Available placeholders inside a Journey:

- `journey.first_event.properties.<key>` — the event that triggered Journey entry.
- `journey.last_event.properties.<key>` — the most recent Custom Event the Journey instance captured.
- `journey.event.<EVENT_NAME>.properties.<key>` — a specific named event captured by this instance.

### Segment users by event (Early Access)

Custom Event segmentation is in Early Access. Email `support@onesignal.com` with company name + App ID(s) to enable.

**Limitations to call out:**
- Not supported with Email Warm-Up or A/B tests.
- Cannot power Journey entry rules (use a Custom Event entry rule directly).
- Cannot be combined with other segment filters.
- Time-based filters reference event RECEIVED time, not original event time. For historical imports, store the original event time as a Tag (Unix timestamp) and use the tag's "Time Elapsed" operator instead.

## Journey Property Storage Limit

Each Journey instance stores up to **100 event properties per user** (oldest dropped). If a user fires many events with many properties during a single Journey instance, older property values may be dropped. For reliable personalization, reference the most recent event with `journey.last_event` rather than relying on a specific older event being present.

## Integration Sources

OneSignal connects to 25+ external sources for Custom Event imports — no custom code required. Examples:

| Source | Type |
|---|---|
| **Twilio Segment** | Streaming + cohort sync |
| **Amplitude** | Cohort + event sync |
| **Mixpanel** | Cohort + event sync |
| **Snowflake** | Data warehouse import |
| **Google BigQuery** | Data warehouse import |
| **Apache Kafka** | Stream consumer |
| **Google Sheets** | No-code spreadsheet import |
| **HubSpot** | CRM sync |

All sources are billed equivalently. Browse the full list at **Data > Integrations**.

## Tags vs Custom Events

| | Tags | Custom Events |
|---|---|---|
| **What** | Persistent user attributes | Point-in-time records of behavior |
| **Updates user profile** | Yes | No (records the event) |
| **Visibility** | User profile, segment filter | Custom Events page, user activity timeline |
| **Use cases** | Plan tier, language, lifetime value, feature flags | Purchases, signups, milestones, abandoned actions |
| **Personalization** | `{{user.tags.<key>}}` | `{{journey.event.<name>.properties.<key>}}` |
| **Segmentation** | Always supported | Early Access, limited |
| **Journey entry trigger** | No (use a Segment that filters on the tag) | Yes (direct entry rule) |
| **Storage cost** | Free; capped per app | Per-event billing |

**Rule of thumb:** if it's a *state*, use a Tag. If it's an *action that happened at a point in time*, use a Custom Event. Many use cases want both (a `purchase_completed` event AND a `lifetime_value` tag updated on the same hook).

## Plan & Retention

- Available on all paid plans.
- Per-event retention can be configured per event (in the event detail view). Default retention follows your plan.
- All event sources (SDK / API / integration) are billed equivalently.

## API Endpoints

- `Create Custom Events` (`POST /api/v1/apps/{app_id}/integrations/custom_events`)
- `View Custom Events` (list by app)
- `Get Custom Event` (one by ID)
