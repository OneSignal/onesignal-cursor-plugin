# OneSignal Templates — Reference

## Where Templates Live

- Dashboard: **Messages > Templates**.
- API: `Create Template`, `Update Template`, `Delete Template`, `View Template`, `Copy Template to Another App`.
- Email migration: **Email Template Forwarding** — forward a rendered email from another platform to a OneSignal capture address; OneSignal extracts the HTML and creates a template.

## Channels

| Channel | Editor | Notes |
|---|---|---|
| **Push** | Dashboard composer | Headline, body, big image, click action URL, action buttons (with Action IDs), badge, sound, channel category (Android), critical alert (iOS). |
| **Email** | Drag-and-drop OR HTML editor | Subject + preview + body, from name, from address, reply-to, sending domain, unsubscribe link customization. Supports Data Feeds for real-time API content. |
| **SMS** | Plain composer | Body (≤160 chars per segment standard), MMS media URL, sender ID / phone number. Required: STOP/HELP keyword opt-out language for US compliance. |

**In-app messages do not use the Templates page.** They're composed in the dedicated in-app composer; when used inside a Journey, the IAM is **copied not referenced** — duplicating a Journey makes independent IAM copies.

## Template ID

A template's `template_id` is a UUID shown on the template's detail page. It's the field name used in API sends:

```
POST /api/v1/notifications
{
  "app_id": "...",
  "include_subscription_ids": [...],
  "template_id": "f3b3..."
}
```

## Liquid Personalization

Templates support full Liquid syntax. Common placeholders:

| Placeholder | Source |
|---|---|
| `{{user.first_name}}`, `{{user.last_name}}` | User attributes set via SDK / API. |
| `{{user.tags.<key>}}` | Custom tags set via SDK / API. Renders empty if the tag isn't set. |
| `{{user.language}}` | Detected language code. |
| `{{message.url}}` | Link in a message (for tracking purposes). |
| `{{journey.first_event.properties.<key>}}` | Custom Event property — only valid when the template runs inside a Journey with a Custom Event entry rule. |
| `{{journey.last_event.properties.<key>}}` | Most recent Custom Event captured by the Journey instance. |
| `{{journey.event.<EVENT_NAME>.properties.<key>}}` | A specific named event captured by the Journey instance. |

Use Liquid filters: `{{user.first_name | default: "there"}}` for fallbacks, `{{purchase.amount | round: 2}}` for formatting.

For email-only **Data Feeds**, Liquid can reference `{{data_feed.<feed_id>.<field>}}` — the email is rendered at send time with live API data.

## Multi-Language Variants

Each template can carry localized variants keyed by language code (e.g. `en`, `es`, `fr`). At send time, OneSignal picks the variant matching the recipient's `user.language`; if no variant exists for their language, the default (English) variant is used.

Surface multi-language as an optional addition only if the app already has Subscriptions in multiple languages (check the Languages report).

## Updating Templates

- **Dashboard**: Templates page → ⋯ → Edit.
- **API**: `Update Template`.
- Updating does NOT reset performance stats; new metrics accumulate alongside old.
- Past sends retain the content they were sent with — updates only affect future sends.

## Deleting Templates

- **Dashboard**: Templates page → ⋯ → Delete.
- **API**: `Delete Template`.
- **Cannot delete a template in use by a Journey.** Remove the template from the Journey or delete the Journey first.
- Deletion is irreversible and removes all associated data.

## Per-Send Overrides

API sends can override individual template fields:

```json
POST /api/v1/notifications
{
  "app_id": "...",
  "template_id": "f3b3...",
  "contents": {"en": "Custom message just for this send"}
}
```

The `contents`, `headings`, `email_body`, etc. fields override the template values for that single send only. The template itself isn't modified.

## Copy to Another App

`Copy Template to Another App` API copies any template type (push / email / SMS) from one OneSignal app to another. **One-time copy, not a live sync** — edits to the source template don't propagate to the copy.

## Email Template Forwarding

Each OneSignal app gets a unique email forwarding address. Forward a fully-rendered email from any platform (Mailchimp, SendGrid, ConvertKit, etc.) to the address; OneSignal extracts the HTML body, subject, and from address into a new template.

## Aggregate Stats (Templates page)

| Column | Description |
|---|---|
| **Last Sent** | Date/time the template was last used. |
| **Delivered** | Total successful deliveries (push: to APNs/FCM; email: to inbox; SMS: to carrier). |
| **Opened** | Email opens (including repeats). N/A for push or SMS. |
| **Clicked** | Total clicks on the notification or links. |
| **CTR** | (Clicked ÷ Delivered) × 100%. |

For per-send breakdowns, use Template Analytics (linked from the template detail page).

## Plan / Retention

- Template content is retained for the lifetime of the template (until deleted).
- Aggregate Templates-page analytics are lifetime.
- Per-send analytics follow the plan's retention policy.

## API Endpoints

- `Create Template` / `Update Template` / `Delete Template` / `View Template`
- `View Templates` (list)
- `Copy Template to Another App`
- `Create Message` (with `template_id`)
