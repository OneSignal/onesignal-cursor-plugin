# OneSignal Custom Events — Reasoning Examples

## 1. Vague request

User: "How do I track user behavior in OneSignal?"

- Specified: nothing.
- Decision: explain Tags vs Events first (since the answer depends). Ask 1 single-select: "What do you want to track? — A specific action that happens (`purchase`, `signup`) → Custom Event / A persistent user attribute (`plan tier`, `language`) → Tag / Both / Type your answer".

## 2. Designing a purchase event

User: "I want to track purchases."

- Tools: `list_custom_events` to check if `purchase_completed` already exists; check Source Breakdown if it does.
- Defaultable: name (`purchase_completed`), idempotency strategy (use `order_id` as the basis for `idempotency_key`), source recommendation (server-side from your checkout webhook for reliability).
- Open: which properties to include.
- Decision: 1 AskUserQuestion call with 1 question — multi-select for properties (order ID / total / currency / item count / product IDs / customer segment / type your own). Name it `purchase_completed`. Suggest also setting a `lifetime_value` Tag in the same hook for "VIP" segmentation later.

## 3. Abandoned cart

User: "I want to send abandoned-cart messages."

- Tools: `list_custom_events` for existing `cart_updated` and `purchase_completed`; `list_journeys` to see if a flow already exists.
- Decision: explain the standard pattern: `cart_updated` event from your store (with cart contents in properties) used as both the Journey **entry** AND **exit** rule (so a new cart update restarts the timer with fresh data); `purchase_completed` as a separate exit rule (success exit). Confirm the event names exist or surface as a prerequisite. Then route to the journeys skill for the actual Journey design.

## 4. Onboarding milestones

User: "Track when users complete onboarding."

- Anti-pattern check: NOT one event with `onboarding_state: "step_3"` properties. That's hard to branch on.
- Recommendation: discrete events per milestone — `signup_completed`, `profile_completed`, `first_action_completed`, `onboarding_completed`. Each lets a Journey Wait Until step branch on a specific milestone.
- Decision: 1 AskUserQuestion call with 1 multi-select for which milestones to track (suggest the four above + "type your own").

## 5. Diagnosing duplicates

User: "My users are getting every Journey message twice."

- Tools: load the Custom Events detail view for the event the Journey uses → check **Source Breakdown**. If the event comes from BOTH SDK AND a backend integration, that's the cause.
- Diagnosis path:
  1. Confirm Source Breakdown shows multiple sources for the entry event.
  2. Pick a single source of truth (usually the backend, since it's deterministic).
  3. In the SDK code, remove the `OneSignal.User.trackEvent(...)` call OR add `idempotency_key` to both sources derived from the same canonical ID.
- Decision: explain the diagnosis, ask 1 single-select on which source to keep (backend / SDK / both with `idempotency_key`).

## 6. "Is this an event or a tag?"

User: "Should I store the user's subscription tier (free / pro / enterprise) as an event or a tag?"

- Decision: that's a state, not an action → **Tag**. (Use Custom Events for state CHANGES if you want to message on the change: `subscription_upgraded`, `subscription_downgraded`.) Surface that you can have BOTH: a `tier` Tag for segmentation + `subscription_upgraded` event for triggering a "welcome to Pro" Journey.

## 7. Backfilling historical events

User: "I want to import 6 months of purchases from my data warehouse."

- Tools: confirm Snowflake / BigQuery / etc. integration is set up (`list_integrations`).
- Constraint: `timestamp` field preserves original event time, BUT segmentation time-filters reference event RECEIVED time (not original). For "purchased in last 30 days" Segment filtering, original time matters.
- Workaround: import with `timestamp` set; ALSO write the original event time to a Tag (Unix timestamp) so Segments can use the tag's "Time Elapsed" operator on the real time.
- Decision: explain the constraint and the workaround. Ask 1 single-select on whether they want segmentation by original time (need the tag workaround) or just personalization / Journey triggering (timestamp alone is fine).

## 8. Personalize a message with event data

User: "Use the user's purchase amount in the confirmation email."

- Tools: confirm the relevant event (likely `purchase_completed`) has the property they want (`total`).
- Decision: show the Liquid: `Your order total: ${{ journey.first_event.properties.total | round: 2 }}`. Surface the rendering risk: if the property is missing on the triggering event, the placeholder renders empty — wrap with `| default: "N/A"` or similar.

## 9. Hitting the 2024-byte limit

User: "I'm trying to send a `cart_updated` event with all the items in the cart and it's failing."

- Diagnosis: 2024-byte payload limit per event. A cart with 50 items and full product data probably exceeds it.
- Workaround options: send a truncated cart (top 5 items + total count + total price); send one event per item; use a Tag for the item ID list and the event for the total only.
- Decision: explain the limit and propose the most fit-for-purpose workaround given the user's downstream use (personalization vs Journey branching).

## 10. Integration source choice

User: "I have my events in Mixpanel — how do I get them into OneSignal?"

- Tools: confirm Mixpanel integration is available (yes — listed in the integrations directory).
- Decision: walk through the Mixpanel integration setup. Skip AskUserQuestion. Surface that all sources are billed equivalently, so the choice is about engineering effort + freshness, not cost.
