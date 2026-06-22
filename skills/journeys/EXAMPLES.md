# OneSignal Journeys — Reasoning Examples

Worked traces. Read when the user's request resembles one of these patterns; use the trace as a thinking template, but write your own questions and summary.

---

## Anatomy of a Great AskUserQuestion Call

These are the actual JSON payloads to model after. Notice how few questions each batch contains and how concrete the options are — every option is a real value, not a placeholder. The Skip Rules in `SKILL.md` did most of the work upstream.

### A. "Build me a welcome series for new app signups"

**Reasoning before calling AskUserQuestion:**
- Pattern: onboarding → resolved by Skip Rules.
- Channels: push + email → resolved (onboarding default).
- Cadence: D0 / D2 / D7 / D14 → resolved (onboarding default).
- Re-entry: none → resolved.
- Schedule: start now → resolved.
- Entry: `signup_completed` → confirmed via `list_custom_events`.
- **Open: just the goal action** (the exit condition). Everything else: silent default.

→ One question, one call:

```json
{
  "questions": [
    {
      "id": "goal_action",
      "header": "This becomes the exit condition — users leave the journey when they hit it",
      "question": "What's the success action you want new users to complete?",
      "multiselect": false,
      "options": [
        { "label": "Complete their profile", "description": "Photo, preferences, bio" },
        { "label": "Make their first purchase", "description": "For ecommerce / paid apps" },
        { "label": "Use a core feature", "description": "e.g. start a workout, post a comment, send a message" },
        { "label": "Type your answer…" }
      ]
    }
  ]
}
```

Then summarize the full Journey with **every** silent default named under "Assumptions". The user can correct any of them in the next turn.

### B. "Re-engagement journey for users inactive 14 days, push then email"

**Reasoning:** pattern, threshold, channels, sequence — all specified. `list_segments` shows a `last_session > 14d` segment exists. Defaults handle exit ("user becomes active"), re-entry (14 d), name. **0 Open dimensions.**

→ **No AskUserQuestion call at all.** Go straight to a summary with all assumptions named. The user adjusts in the next turn if anything's wrong. Asking redundant questions when the pattern is fully specified is a Q-quality failure.

### C. "I want to send users a push when their cart sits idle"

**Reasoning:** abandoned-cart pattern. `list_custom_events` returns `cart_updated` ✓ and `cart_abandoned` ✓ but no `purchase_completed`. Two ambiguities:
- Which Custom Event names the abandonment? (`cart_updated` is the more common convention; `cart_abandoned` works if explicitly fired.)
- Is `purchase_completed` configured? Without it, the Journey can't exit on purchase.

→ Two questions, single call. Order by impact (entry event first, since it gates everything):

```json
{
  "questions": [
    {
      "id": "abandonment_event",
      "header": "This becomes the entry trigger AND the exit-restart trigger",
      "question": "Which Custom Event marks an abandoned cart in your app?",
      "multiselect": false,
      "options": [
        { "label": "cart_updated", "description": "Fires every time the cart changes (recommended — exit-restart works automatically)" },
        { "label": "cart_abandoned", "description": "Fires after a fixed inactivity window — entry only, no auto-restart" },
        { "label": "Type the event name…" }
      ]
    },
    {
      "id": "purchase_event",
      "header": "Without this, the journey can't exit on a successful checkout",
      "question": "Do you have a `purchase_completed` (or similar) Custom Event configured?",
      "multiselect": false,
      "options": [
        { "label": "Yes — use purchase_completed" },
        { "label": "Yes — but it has a different name", "description": "We'll ask which one" },
        { "label": "No — design the journey without a purchase exit", "description": "Users will exit only via cart updates" },
        { "label": "I'll set one up first" }
      ]
    }
  ]
}
```

Notice the lack of channel / timing / cadence questions — those resolved via Skip Rules (push at 1h, email at 24h, no SMS unless asked).

---

## 1. Vague request — minimal user prompt

User: "Create a journey."

- Specified: nothing.
- Ambiguous: pattern, entry, channels, content, everything.
- Decision: pattern is the FIRST decisive question because it pre-fills most other dimensions. Ask 1 single-select question for pattern (welcome / re-engagement / abandoned cart / promo / recurring / event-driven / type your answer). Don't pre-batch all 10 dimensions — wait until pattern is picked.

## 2. Fully-specified — skip AskUserQuestion entirely

User: "Create a re-engagement journey for users inactive for 7 days. Push first, then email if no response, channels are configured."

- Specified: pattern (re-engagement), inactivity threshold (7 d), channels (push then email), step sequence sketch.
- Tools to ground first: `list_segments` to see if a `last_session > 7d` segment exists; `list_journeys` to detect duplicates.
- Defaultable: exact wait between push and email (default 2 days), exit on "user becomes active" (the re-engagement default), re-entry after 7 days, name ("Re-engagement — 7 day inactive").
- Decision: NO AskUserQuestion. Summarize the proposed Journey with assumptions named. The user can correct any assumption in the next turn.

## 3. Abandoned cart — light AskUserQuestion

User: "Send users a push 1 hour after they update their cart and an email 24 hours later if they haven't checked out."

- Specified: pattern (abandoned cart), step sequence, channels.
- Tools to ground first: `list_custom_events` — confirm `cart_updated` and `purchase_completed` exist. If they don't, the design is blocked on a prerequisite.
- Ambiguous: which exact event names exist, whether to add SMS escalation.
- Decision: 1 AskUserQuestion call with 2 questions — confirm event names (single-select with detected events + type-your-own) and SMS escalation (single-select yes/no/maybe). Skip the timing — the user already specified it.

## 4. Recurring weekly

User: "Send a weekly digest email every Friday morning to subscribed users."

- Specified: pattern (recurring), cadence (weekly Friday), channel (email), audience (subscribed users).
- Defaultable: morning time window (e.g. 9–11 AM in user TZ), re-entry duration (7 days to match weekly cadence).
- Decision: skip AskUserQuestion or ask 1 question for the time window. Surface the recurring rule explicitly: "Re-entry of 7 days, time window 9 AM – 11 AM Friday in user's timezone — the re-entry duration must exceed the time-window duration to prevent double-sends, which it does."

## 5. Channel not set up

User: "Send an SMS reminder 3 days into my onboarding Journey."

- Specified: SMS channel, timing (3 days in).
- Tools to ground first: `get_platform_settings` — check if SMS is configured. (For US sending also check 10DLC/toll-free registration.)
- Decision: if SMS isn't configured, explain the constraint and ask 1 single-select on how to proceed (set up SMS, swap to push/email, skip the SMS step, continue anyway). If SMS IS configured but the audience has very few subscribed phone numbers, flag that as a warning in the summary.

## 6. Branch by action button

User: "I want to branch the journey based on which CTA the user clicked on the push."

- Specified: branching intent.
- Constraint: built-in Yes/No can't see button-specific clicks.
- Decision: explain the Custom Event workaround (assign a unique action ID to each push action button → SDK click listener emits a Custom Event with `{button: <action_id>}` → Wait Until step branches on the event property). Don't ask AskUserQuestion unless multiple action button labels are unclear; otherwise summarize the pattern and offer to walk through the SDK code.

## 7. User pushes back on the summary

(After previous turn) Agent summarized a re-engagement Journey with 7-day re-entry. User: "Change re-entry to 14 days, drop SMS, and add an exit on `subscription_renewed`."

- Specified: re-entry (14 d), drop SMS step, add exit on `subscription_renewed`.
- Tools to ground: `list_custom_events` to confirm `subscription_renewed` exists.
- Decision: re-summarize the revised Journey (don't just say "OK, updated" — let the user verify). Re-confirm any assumptions you carried over from the previous summary. Wait for explicit re-approval before creating.

## 8. Duplicate detection

User: "Set up a welcome series for new signups."

- Specified: pattern (welcome / onboarding), trigger (new signups).
- Tools to ground first: `list_journeys` — if a "Welcome Series" already exists, surface it: "You already have a 'Welcome Series' Journey created on 2026-01-15. Want to inspect it, duplicate and modify, or create a fresh one?"
- Decision: depending on the user's response, route to inspection, duplication, or new-design flow. Don't blindly create a duplicate.

## 9. Live-edit caveat

User: "Add another email step at the end of my running 'Onboarding 2026' Journey."

- Tools to ground first: load the Journey and inspect its current shape and entry rules.
- Constraints: step changes apply immediately to in-flight users (they'll see the new step if they haven't reached the end yet); settings changes don't affect in-flight users. Split Branches are locked.
- Decision: explain the live-edit semantics in the summary. Ask 1 question only if the new step's content/timing is ambiguous; otherwise propose the addition + the live-edit caveat and request approval.

## 10. Limited-entry pattern

User: "Make sure users only enter this Journey at most twice."

- Pattern: limited-entry. Use a `journey_count` tag.
- Decision: explain the pattern (initial entry: tag `journey_count: 1`; second entry: tag `journey_count: 2`; audience excludes `journey_count: 2`; re-entry rule allows the second visit). Confirm the tag name. Skip AskUserQuestion unless the user wants a different cap or different tag name.
