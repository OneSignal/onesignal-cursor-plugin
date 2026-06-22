# OneSignal Messages — Reasoning Examples

## 1. Vague request

User: "Send a message."

- Specified: nothing.
- Decision: channel is the FIRST decisive question. Ask 1 single-select (push / email / SMS / in-app).

## 2. Push blast — fully specified

User: "Send a push to my 'Active Users' segment that says 'Sale ends tonight!' linking to onesignal.com/sale."

- Specified: channel (push), audience (Active Users), body, click action URL.
- Tools: `list_segments` to confirm "Active Users" exists; `preview_segment_count` to estimate audience size; `get_platform_settings` for push readiness.
- Defaultable: schedule (send now), name ("Flash Sale Push — 2026-05-12"), no A/B test, no conversion tracking offered.
- Decision: NO AskUserQuestion. Summarize: "Push to 'Active Users' (~12,400 Subscriptions, of which ~9,800 are subscribed and will receive), body 'Sale ends tonight!', click → onesignal.com/sale, sending now in app timezone, no A/B, no conversion tracking. Want me to add conversion tracking on a `purchase_completed` event before sending?" Wait for approval.

## 3. Scheduled email — partial info

User: "Schedule an email for Friday morning to my 'Newsletter Subscribers' segment about our new pricing page."

- Specified: channel (email), schedule (Friday morning), audience (Newsletter Subscribers), topic (new pricing).
- Tools: `list_segments` (Newsletter Subscribers exists?); `get_email_setup_status` (sending domain authenticated?); `list_templates` (any matching template?).
- Open: exact time (9 AM in app TZ?), exact subject + body, sender from name.
- Decision: 1 AskUserQuestion call with 3 questions: (1) exact send time (9 AM, 10 AM, 11 AM, type your own — single-select), (2) subject line (with a draft suggestion + "let me write my own"), (3) want to use template `<existing-newsletter-template>` or write fresh?

## 4. OTP / transactional

User: "Send an OTP code to a phone number I'll specify."

- Specified: channel (SMS), purpose (OTP), per-recipient send.
- Tools: `get_platform_settings` for SMS + 10DLC; check for an existing OTP template.
- Decision: explain this is best done via the API (per-send) with a `template_id`. Walk through the API call shape with the recipient's phone in `include_phone_numbers`. Skip AskUserQuestion — give them the recipe.

## 5. A/B test

User: "Send a push but A/B test two subject lines."

- Specified: channel (push), A/B test on heading.
- Tools: confirm push setup; check if a conversion event exists (`list_custom_events`).
- Decision: 1 AskUserQuestion call with 2 questions: (1) variant A heading + variant B heading (in body, since options can't be free-form text — actually use single-select with example pairs OR ask in body and have user free-text), (2) conversion event to optimize on (single-select from the existing custom events + "no conversion tracking"). Surface that an A/B test needs an audience large enough to detect a difference (rule of thumb: 5k+ per variant).

## 6. In-app message

User: "Show an announcement in my mobile app for the next 7 days."

- Specified: channel (IAM), delivery schedule (7 days), purpose (announcement).
- Open: trigger (immediately on next session vs custom event vs segment match), content, audience targeting.
- Decision: 1 AskUserQuestion call with 2 questions: (1) trigger (single-select: next session / when they fire <event> / when they enter <segment> / type your own), (2) content (free-text in a follow-up since options can't fit). Surface IAM session rule (won't show until next session, 30+ s background then re-open).

## 7. "Send to everyone"

User: "Send a push to everyone."

- Tools: `preview_segment_count` for "All Users" segment.
- Surface: "everyone" defaults to all subscribed push Subscriptions of the app — confirm count.
- Decision: 1 single-select question to confirm: "Send to all ~25,400 subscribed push Subscriptions, OR narrow to a specific segment?" If they confirm "all", proceed; otherwise route to segments skill or pick from `list_segments`.

## 8. Test send

User: "Test the message before I send it for real."

- Decision: explain the Test User pattern — mark Subscriptions as Test Users in their profile, then audience = "Test Users" segment. Don't ask AskUserQuestion; give the recipe and offer to set it up.

## 9. Channel not set up

User: "Send an SMS to my 'US Customers' segment."

- Tools: `get_platform_settings` for SMS + 10DLC registration status.
- Constraint: if SMS isn't set up OR 10DLC not registered, US sends will be carrier-blocked.
- Decision: explain the constraint. 1 single-select question on how to proceed (set up SMS + register 10DLC first / fall back to email or push / continue and accept failures). Don't pretend the send will work.

## 10. Audience refinement loop

(After previous turn) User: "That audience is too big — narrow to people who clicked an email in the last 30 days."

- Decision: re-summarize the send with the narrower audience (you may need to load the segments skill to define the new exclusion). Re-run `preview_segment_count` and surface the new estimate. Wait for approval.
