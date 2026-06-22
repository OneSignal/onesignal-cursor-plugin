# OneSignal Templates — Reasoning Examples

## 1. Vague request

User: "Create a template."

- Specified: nothing.
- Tools: `list_templates` to detect duplicates.
- Decision: channel is the FIRST decisive question (push vs email vs SMS — they have different fields). Ask 1 single-select.

## 2. Push template — fully-specified

User: "Create a push template called 'Flash Sale' that says 'Hey {{user.first_name}}, 24-hour sale ends tonight!' and links to onesignal.com/sale."

- Specified: channel (push), name, body, click action URL, personalization (`user.first_name`).
- Tools: `list_templates` to confirm "Flash Sale" doesn't exist.
- Decision: NO AskUserQuestion. Summarize: "Push template 'Flash Sale' — body uses `{{user.first_name}}` (will render the user's first name; defaults to empty if not set — recommend adding `| default: 'there'`), click action `onesignal.com/sale`, no big image, no action buttons. Ready to create?"
- Surface: the empty-render risk for `first_name`, and offer to add a Liquid default.

## 3. Email forwarding migration

User: "Move my Mailchimp welcome email into OneSignal."

- Specified: channel (email), source (Mailchimp).
- Path: Email Template Forwarding, not manual HTML paste.
- Decision: explain the forwarding flow — they need their app's unique forwarding address (in dashboard: Email > Templates > Import). Offer to walk through it. NO AskUserQuestion needed at this stage.

## 4. Transactional / OTP template

User: "Create a template for OTP codes."

- Specified: purpose (OTP/verification).
- Defaultable: channel (SMS is the conventional OTP channel; ask if email is also wanted), body shape (`Your code is {{code}}. Valid for 10 minutes. Don't share.`).
- Tools: confirm SMS setup + 10DLC registration via `get_platform_settings`.
- Decision: 1 multi-select on channels (SMS / Email / both) plus a confirm on the message body. Surface that `{{code}}` is a Custom Event property — must be set when triggering the OTP send, otherwise renders empty.

## 5. Multi-language

User: "Add Spanish to my welcome email template."

- Specified: existing template, new language variant.
- Tools: load the existing template via `get_template` (or `list_templates` then pick).
- Decision: ask for the Spanish copy (subject + body). Surface that fall-back behavior: users with `language: es` get the Spanish variant; everyone else stays on the default (English).

## 6. "Why isn't my personalization rendering"

User: "My push template has `{{user.first_name}}` but it's coming through blank."

- Diagnosis path: the `first_name` user attribute isn't set on those Subscriptions. Two fixes: (a) set the attribute via SDK on signup/login, OR (b) add a Liquid default: `{{user.first_name | default: "there"}}`.
- Decision: explain both paths. Don't ask AskUserQuestion — this is diagnostic, not creation. Offer to update the template with the Liquid default if the user wants the quick fix.

## 7. Use template in API send

User: "How do I send this template to a single user via API?"

- Decision: show the API call shape:
  ```json
  POST /api/v1/notifications
  {"app_id": "...", "template_id": "<from-template-detail-page>", "include_subscription_ids": ["<sub_id>"]}
  ```
- Surface: where to find `template_id` (template detail page), and that you can override `contents` / `headings` per send.

## 8. Delete blocked by Journey

User: "Delete the 'Old Welcome' email template."

- Tools: check if any Journey uses it (inspect Journeys with `list_journeys`, then look at message steps).
- Constraint: if a Journey references it, deletion fails.
- Decision: explain — either remove the template from the Journey first, or delete the Journey. Don't attempt the delete without warning.

## 9. Template vs message confusion

User: "Send an email to my Pro plan users."

- This is a **send** request, not a template request.
- Decision: route to the `messages` skill (or load it next). Don't create a template they didn't ask for. If they want to reuse the content later, you can offer to "save this as a template" after the send.

## 10. Copy across apps

User: "Copy this welcome push template to my Android app's OneSignal app."

- Decision: explain `Copy Template to Another App` API. Confirm the target app's app_id. Surface that it's a **one-time** copy — edits don't propagate. Offer to walk through the API call or do it via the prototype's tool.
