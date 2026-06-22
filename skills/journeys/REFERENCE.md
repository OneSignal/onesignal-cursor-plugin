# OneSignal Journeys — Reference

Detailed product rules and constraints. Read when you need to verify a fact before summarizing or warning the user.

## Entry Rules

- A Journey's entry is **Segment-based** OR **Custom Event-based** — never both. Mutually exclusive at design time and locked once the Journey goes live.
- Switching entry type after launch requires duplicating and reconfiguring; the live Journey can't be edited.
- A user can be in multiple Journeys at the same time.

### Segment-based entry

- Configure with **Include Segment** and **Exclude Segment** lists.
- Segment checks happen at the Subscription level but consider all of a user's Subscriptions: if any Subscription matches an Included Segment, the user enters; if any Subscription matches an Excluded Segment, the user is blocked entirely.
- Segments referenced in a live Journey's entry rules are locked. Editing requires archiving the Journey or removing the Segment from the rule first.

### Custom Event-based entry

- Configure with a Custom Event name and optional property filter.
- Each entry stores the triggering event payload, accessible in Liquid as `journey.first_event.properties.<key>`.
- Custom Event entry can put the same user into the same Journey **multiple times in parallel**, each instance carrying its own event payload. To prevent that, add a property filter OR add an exit rule matching the same event name (each new event then ejects the prior instance and re-enters).

### Future additions only

- A Segment-based entry option that ignores all users currently in the included/excluded segments at launch — only users who join the segment AFTER launch can enter.
- **Permanent**: even if a current matcher leaves the segment and rejoins, they're still excluded.
- Once the Journey goes live with this option, the included and excluded Segments are LOCKED. Changing audiences requires duplicating the Journey.

## Exit Rules

- **User becomes active** — `last_session` updates as soon as the user opens the app/site with the OneSignal SDK loaded; useful for re-engagement.
- **Custom Event condition** — a specific event name (with optional property filter) ejects the user.
  - Using the **same Custom Event name** for both entry and exit produces "restart" semantics: each new event ejects the in-progress instance and immediately re-enters with the latest payload. Standard for abandoned-cart updates.
- **No longer matches audience conditions** — auto-eject if the user stops matching the entry Segment.
- **Enters a specific segment** — eject when the user joins a target segment.
- **Tag user on exit** — apply or remove a tag when the user exits early. Leaving the value blank removes the tag. Common uses: tag for cross-Journey exclusion (`in-journey: true`), tag to trigger a follow-up Journey.
- If a user matches BOTH entry and exit rules at entry time, they enter, complete the first step, then exit. Prevent with: a Wait step as the first step, OR an Excluded Segment that filters them out.

## Re-entry Rules

- Re-entry rules apply only to **Segment-based** Journeys. Custom Event Journeys always allow re-entry by default.
- The re-entry timer starts at **exit**, not entry.
- For Time Window-based recurring sends, the re-entry duration must be strictly **longer than the time-window duration** but shorter than the send interval. Re-entry too short = double-sends.
- Editing re-entry rules: updates apply only to users who exit AFTER the change. Earlier exits follow the original re-entry config.

## Schedule

- Start immediately or at a future date.
- Run indefinitely or set an end date. At end date, the Journey is auto-stopped + archived; in-flight users are cut off (no exit/early-exit events fire for them).
- "Stopped + archived" Journeys can be inspected and duplicated but cannot resume.

## Step Catalog

### Action steps

- **Wait** — fixed delay (minutes / hours / days / weeks). Editing the duration only affects users who enter the step AFTER the change; existing timers don't reset.
- **Wait Until** — hold until a Segment entry, message event, or Custom Event happens. Supports multiple conditions (branched on first-condition-met, evaluated top-to-bottom). Supports an **expiration branch** that fires if no condition is met within the timeout. Supports **Event Matching** (when entry is Custom Event-based) to pin which instance progresses. **Only one message-event condition per Wait Until step.**
- **Time Window** — restrict progression to specific days/hours, in the user's timezone if available, otherwise the app default. Releases users between window-start and window-start+15min to prevent traffic spikes.
- **Yes/No branch** — branch on **Segment membership** OR **message behavior** (push: Clicked/Delivered; email: Clicked/Opened/Delivered). Cannot branch on which specific push action button was clicked — needs the Custom Event workaround (see below).
- **Split Branch** — random distribution across up to 20 branches with custom percentages. **Locked once the Journey goes live.** Use to A/B/N test variants or include a no-message control branch. By default, users are re-randomized on re-entry; toggle "Randomize on re-entry" off to keep them sticky.
- **Tag User** — add or remove a user tag. Leaving the value blank removes the tag. Tag changes can take a moment to propagate; recommend a ~15-minute Wait before any subsequent webhook or personalized message that depends on the new tag.

### Message steps

| Channel | Notes |
|---|---|
| **Push** | Sends immediately on step entry. User must have an active push subscription. Use templates from the templates skill. |
| **Email** | Sends immediately. Requires email setup + a subscribed address. Supports Liquid, Data Tags, Data Feeds. |
| **SMS** | Sends immediately. Requires SMS setup + a subscribed phone number. Compliance + 10DLC/toll-free registration required for US. |
| **In-app** | Requires a **new session** to display (30+ seconds in background, then re-opened). Displays only **once per user per Journey**, even on re-entry. **IAMs are copied not referenced** — duplicating a Journey creates independent IAM copies; edits to the original don't propagate. |
| **Webhook** | Sends an HTTP request to an external system. Webhooks must be configured in **Data > Webhooks** before they can be added to a Journey. Webhooks **cannot call OneSignal APIs** (designed for external systems only). Burst-prone — many users hitting a webhook step at once produces an unbatched HTTP burst. Recommend routing through your own server / queue. Use `event.id` to deduplicate retries. Tags are not available in standalone webhook tests; use Test Users in a live Journey for full validation. |

### Channel-skip behavior

If a user lacks a subscription for a message step's channel (no email address, no push token, etc.), that step is silently skipped and the user continues through the Journey.

## Editing a Live Journey

- **Step changes** apply immediately to in-flight users based on where they currently are.
- **Settings changes** (entry, exit, re-entry, schedule) only affect users who enter AFTER the change.
- **Wait duration** changes don't reset existing timers.
- **Updating message content** preserves stats. **Replacing or removing a message step** resets stats from zero for the new step.
- **Split Branches are locked** when live.
- No undo / version history. Recommend duplicating before risky edits.

## Custom Event Mechanics in Journeys

- Each Journey instance stores up to **100 event properties per user** (oldest dropped).
- Templates can reference: `journey.first_event`, `journey.last_event`, `journey.event.<EVENT_NAME>`.
- Use snake_case past-tense event names (`signup_completed`, `cart_updated`, `payment_failed`). Don't rename events that live Journeys depend on.
- Send numbers as numbers, not strings. Numeric filters (`>`, `<`) fail silently otherwise.
- Don't fire the same event from both an SDK AND a backend without `idempotency_key`-based dedup. The double-fire is the #1 cause of "users get every Journey message twice".
- Don't put PII in event properties.

## External IDs

External IDs are strongly recommended for Journeys. Without them, each subscription (email, device, phone) is treated as a separate user — leading to duplicate or conflicting messages across channels for the same person.

## Plan Limits

The number of active (live) Journeys per app is plan-dependent. If the limit is reached, scheduled Journeys won't launch and the most recent scheduler is notified. Resolution: archive an active Journey to free a slot.

## Common Patterns That Need a Workaround

- **Branch by which push action button was clicked.** Built-in Yes/No detects "Clicked" or "Delivered" but not which specific button. Workaround: in your SDK click listener, read the action ID and emit a Custom Event with `{button: <action_id>}`. Then add a Wait Until step in the Journey that branches on the event property.
- **Limited entries.** Use a `journey_count` tag, increment on entry, exclude users with `journey_count = N` from the audience.
- **Cross-Journey exclusion.** Tag users on entry (`in_journey: true`), remove on exit; exclude users with that tag from competing Journeys.
