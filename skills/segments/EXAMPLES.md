# OneSignal Segments — Reasoning Examples

Worked traces. Use as thinking templates; write your own questions and summary.

## 1. Vague request — minimal user prompt

User: "Create a Segment."

- Specified: nothing.
- Tools to ground: `list_segments` so you can avoid recreating an existing one.
- Decision: purpose is the most decisive open dimension because every other decision flows from it. Ask 1 single-select question for purpose (campaign targeting / suppression / analysis / re-engagement / type your answer). Don't pre-batch all 7 dimensions.

## 2. Fully-specified — skip AskUserQuestion entirely

User: "Create a most engaged Segment of my users over the email channel over the last 7 days."

- Specified: signal family (message engagement), channel (email), timeframe (7 days).
- Tools to ground: `list_segments` — if "Engaged Email Users — 7d" already exists, surface it. `get_platform_settings` — confirm email is configured.
- Defaultable: which engagement signals stack (default opens OR clicks), name ("Engaged Email Users — 7d"), AND across the time window.
- Decision: NO AskUserQuestion. Summarize: "Subscriptions where (email opened OR email clicked) in the last 7 days, named 'Engaged Email Users — 7d'. Assumed OR across signals — change to AND if you only want users who did both."

## 3. Inactive in 30 days — light AskUserQuestion

User: "Create a Segment for users who have not opened the app in 30 days."

- Specified: inactivity signal (no app session), timeframe (30 days).
- Tools to ground: `list_custom_events` — if a `purchase` event exists, surface it as an additional inactivity signal the user might want to combine.
- Decision: 1 multi-select question for additional inactivity signals to AND with the no-session filter (no message opens / no purchase event / no custom event / type your answer). Suggest a name ("Inactive Users — 30d").

## 4. VIPs — vertical-aware

User: "Build a VIP audience." (page context: e-commerce app)

- Specified: purpose (cohort identification).
- Tools to ground: `list_segments` (any existing VIP?), `list_custom_events` (look for `purchase` / `add_to_cart` / `subscription_renewed`), inspect tags from a sample user (look for `tier`, `is_premium`, `lifetime_value`).
- Vertical: e-commerce → VIP usually means revenue + repeat purchase.
- Decision: 1 single-select question on which dimension defines value (Revenue total / Repeat purchases / Tag tier / Engagement / Type your answer). Then on the next turn, follow up with the relevant signals based on the choice. The first question shapes the second — this is a legitimate 2-call AskUserQuestion flow (the cap is 2).

User: "Build a VIP audience." (page context: SaaS app)

- Vertical: SaaS → VIP usually means active seats + ARR + product engagement.
- Decision: same question shape but options skew toward "Account ARR / Active seat count / Product engagement / Type your answer".

## 5. Channel without setup

User: "Create a most engaged Segment over SMS in the last 7 days."

- Specified: channel (SMS), timeframe.
- Tools to ground: `get_platform_settings` — check SMS setup.
- Constraint: if SMS isn't configured, the engagement filter has no data. Explain the constraint.
- Decision: 1 single-select on how to proceed (set up SMS first / fall back to a different channel / use custom events or tags / continue anyway and accept an empty Segment).

## 6. Tag-only audience without value

User: "Find users with the `plan` tag."

- Specified: tag key (`plan`).
- Ambiguous: which value matters (`free` / `pro` / `enterprise` / any).
- Tools to ground: inspect a sample of users to see what `plan` values are actually being set.
- Decision: 1 single-select on which value(s) to include (multi-select if multiple values are meaningful — e.g. "all paid plans" = `pro` OR `enterprise`).

## 7. Suppression vs targeting confusion

User: "Build an audience to send my new feature email to."

- Specified: purpose (campaign targeting), context (new feature).
- Defaultable: include subscribed email Subscriptions, exclude users who already saw the feature (if a `saw_new_feature` tag/event exists).
- Tools to ground: `list_custom_events` for a "saw the feature" signal.
- Decision: skip AskUserQuestion if the audience is "all email Subscribers minus people who already saw it"; summarize with the exclusion called out as an assumption. If the user wanted narrower targeting (Pro plan only, US only), they'll correct in the next turn.

## 8. User pushes back

(After previous turn) Agent summarized "Engaged Email Users — 7d" with OR across opens/clicks. User: "Make it AND, and add a `country = US` filter."

- Specified: AND logic, country filter.
- Decision: re-summarize with the corrections. Confirm any assumptions you carried over (timeframe, name). Wait for explicit re-approval before creating.

## 9. Unsupported filter

User: "Create a Segment of users whose lifetime value is over $1000."

- Specified: signal (lifetime value), threshold.
- Tools to ground: inspect for a `ltv` or `lifetime_value` tag, or a `purchase` Custom Event with a `total` property.
- Constraint: there's no built-in "lifetime value" filter. The user needs either a numeric tag (set from your backend) or a Custom Event-based segment (Early Access).
- Decision: explain the constraint, propose two paths (set a `lifetime_value` tag from your backend → use the tag filter with `>1000`, OR enroll in Custom Event segmentation Early Access). Don't pretend the filter exists.

## 10. CSV import lookalike

User: "Add my email list of 5000 customers as an audience."

- This is an import + Segment, not a pure Segment design.
- Decision: explain that the path is (1) import the list as a CSV with an applied tag like `imported_list: customers_2026q1`, then (2) create a Segment that filters on that tag. Don't try to design a behavioral Segment that approximates an arbitrary email list.
