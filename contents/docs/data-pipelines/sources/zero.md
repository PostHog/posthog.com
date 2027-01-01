---
title: Linking Zero as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Zero
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Zero connector syncs workspaces, companies, contacts, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Connect Zero to sync companies, contacts, deals, and activity into your warehouse. Create an API key at [Workspace settings > API keys](https://app.zero.inc/settings/workspace/api).

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

### Full refresh only

The `workspaces` table is re-downloaded on every sync. Each sync replaces the contents of the table.

### Incremental

All other Zero tables support incremental syncing. Pick one of these incremental fields:

- `updatedAt` – the sync fetches rows that were created or changed since the last sync.
- `createdAt` – the sync fetches only rows that were created since the last sync. Changes to older rows are not synced.

PostHog uses the `id` column to merge the new rows into the table. You can also set any of these tables to full refresh.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
