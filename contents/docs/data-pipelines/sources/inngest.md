---
title: Linking Inngest as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Inngest
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Inngest connector syncs events, function runs, cancellations, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Inngest signing key to pull your Inngest data.

Find the signing key for your environment (it starts with `signkey-`) in your [Inngest dashboard](https://app.inngest.com/) under **Settings** → **Signing key**. A signing key authenticates both the v1 and v2 REST APIs, so no extra scopes are required. To pull a branch environment instead, also enter its name in the **Environment** field.

Inngest retains event and run history for a plan-dependent window (from 24 hours up to 90 days), so schedule frequent syncs to keep a complete history in PostHog.

You'll be asked for:

- **Signing key**: for example `signkey-prod-...`.

## Sync modes

<SyncModes />

Four Inngest tables sync only new rows. PostHog sends the last synced value as a time filter to the Inngest API:

| Table           | Sync mode   | Incremental field   |
| --------------- | ----------- | ------------------- |
| `events`        | Append only | `received_at`       |
| `function_runs` | Incremental | `event_received_at` |
| `runs`          | Incremental | `queuedAt`          |
| `run_traces`    | Incremental | `run_queued_at`     |

Events do not change after Inngest receives them, so `events` uses append-only sync. The status and output of a run can change after PostHog reads it. Thus `function_runs`, `runs`, and `run_traces` use incremental sync, and each sync re-reads the last hour of runs. A run that is still in progress after that hour gets its final status only on a full refresh.

`function_runs` finds runs from the events that triggered them, so it does not include cron or invoke runs. `runs` includes all runs. `run_traces` sends one request for each run, so this table is off by default. Turn it on in the source's schema settings.

The other tables (`apps`, `functions`, `cancellations`, `environments`, `webhooks`, `event_keys`, `signing_keys`, `session_keys`, `sessions`, `session_runs`, `experiments`, and `experiment_variants`) use full refresh, because their Inngest endpoints don't have a time filter. Each sync replaces the contents of these tables. `session_runs` sends one request for each session, so this table is also off by default.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the signing key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
