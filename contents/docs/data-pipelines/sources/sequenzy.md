---
title: Linking Sequenzy as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Sequenzy
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Sequenzy connector syncs subscribers, tags, lists, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Create an API key in Sequenzy under **Workspace Settings > API Keys** with read access to subscribers, tags, lists, segments, campaigns, sequences, and analytics.

You'll be asked for:

- **API key**: for example `seq_live_...`.

## Sync modes

<SyncModes />

These tables support incremental sync. Incremental syncs merge new rows into the table and update rows that changed:

| Table             | Incremental field |
| ----------------- | ----------------- |
| `email_sends`     | `createdAt`       |
| `campaign_events` | `eventTime`       |
| `sequence_events` | `eventTime`       |
| `account_events`  | `eventTime`       |

The Sequenzy API keeps only recent data for these tables. It keeps 14 days of email sends, returns up to 90 days of campaign and sequence events, and keeps only the newest 500 events for each account. Use incremental sync to keep the older rows in PostHog after the API removes them. Each `email_sends` sync reads all 14 days again, because a send's status can change after the send is created.

All other Sequenzy tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
