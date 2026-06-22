---
name: onesignal-setup
description: Use this skill when the user wants to install, configure, authenticate, test, or troubleshoot the OneSignal Cursor plugin or OneSignal MCP server. Triggers on "set up OneSignal in Cursor", "configure the OneSignal MCP", "ONESIGNAL_REST_API_KEY", "MCP server failed", "how do I connect Cursor to OneSignal", or any first-run plugin setup question.
---

# OneSignal Cursor Plugin Setup

## Purpose

Help the user connect Cursor to OneSignal through the hosted OneSignal MCP server.

This plugin currently uses OneSignal REST API key authentication. OAuth support can be added later after the hosted OAuth MCP flow is verified end to end in Cursor.

## Required Setup

The user needs:

- Cursor with plugin support.
- A OneSignal app.
- A OneSignal REST API key for that app.
- The `ONESIGNAL_REST_API_KEY` environment variable available to Cursor.

The plugin MCP config sends the key as an `api_key` header to:

```text
https://mcp.onesignal.com/mcp
```

## Authentication Guidance

Tell users to set the environment variable before opening Cursor:

```bash
export ONESIGNAL_REST_API_KEY=replace-with-your-rest-api-key
```

Use a test app or least-privilege key first. Never ask users to paste API keys into chat, source files, rules, skills, commits, screenshots, or issue reports.

If Cursor was already open when the variable was set, ask the user to reload Cursor with `Developer: Reload Window` or fully restart Cursor.

## First Test

Use a read-only or utility MCP tool first. Prefer:

- `onesignal_health`
- `onesignal_config`
- `onesignal_reference_overview`
- `list_segments` with a known test app id

Do not start with message sends, segment updates, template updates, Journey creation, exports, or subscription transfers.

## Troubleshooting

If tools do not appear:

1. Confirm the plugin is installed or symlinked into `~/.cursor/plugins/local/onesignal`.
2. Confirm `.cursor-plugin/plugin.json` is at the plugin root.
3. Confirm `mcp.json` has a top-level `mcpServers` object.
4. Reload Cursor.
5. Check Cursor's MCP logs from the Output panel.

If tools appear but calls fail:

1. Confirm `ONESIGNAL_REST_API_KEY` exists in Cursor's environment.
2. Confirm the key is for the app being queried.
3. Confirm the app has MCP access enabled if feature flags are used.
4. Retry with a read-only utility tool.

## Safety Defaults

For any write or send operation:

- Prefer test apps and test users.
- Summarize app id, audience, content, timing, and expected effect.
- Require explicit user approval before running the tool.
- Add an extra confirmation for large audiences, production apps, deletes, or irreversible operations.

