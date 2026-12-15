---
title: Linking SafetyCulture as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: SafetyCulture
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The SafetyCulture connector syncs your workplace-operations data – inspections and their answers, templates, corrective actions, issues, assets, users, groups, sites, and schedules – into the PostHog data warehouse, so you can analyze your safety and operations workflows alongside your product data.

## Prerequisites

You need a SafetyCulture account on a **Premium or Enterprise plan** with permission to create an API token. Data feed access follows the token owner's permissions, so SafetyCulture recommends granting the **Data Access** permission for warehouse integrations.

## Adding a data source

<SourceSetupIntro />

When linking SafetyCulture, you'll need:

- **API token** – generate one under **Account settings → Integrations → Manage API tokens** in [SafetyCulture](https://app.safetyculture.com).

API tokens expire after 30 days of inactivity, so SafetyCulture recommends a service user token for long-term integrations.

## Sync modes

<SyncModes />

These tables support incremental sync:

- `inspections`, `inspection_items`, `templates`, `actions`, and `contractor_companies` on `modified_at`, via SafetyCulture's server-side `modified_after` filter.
- `schedule_occurrences` on `due_time`. Each sync starts 45 days before the latest synced `due_time`, because an occurrence can change status until its due time.
- `activity_log_events` on `event_at`. Each sync starts 3 days before the latest synced `event_at`, because a client that was offline can upload an event late.

All other tables use full refresh.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If you see an authentication error, your API token is invalid or has expired – tokens expire after 30 days of inactivity. Generate a new token (ideally for a service user), then reconnect.
- If you see a permissions error on a specific table, the token's user is missing access to that data feed. Grant the user the **Data Access** permission in SafetyCulture, then reconnect.

<TroubleshootingLink />
