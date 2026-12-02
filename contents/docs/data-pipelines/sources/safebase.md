---
title: Linking SafeBase as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: SafeBase
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The SafeBase connector syncs your Trust Center access requests and accounts into the PostHog data warehouse, so you can join them with your product data or use them to trigger workflows.

> **Note:** The SafeBase source is in beta.

## Prerequisites

A SafeBase API key with the `accounts:view` scope. PostHog only reads data, so the key needs no other scopes. See the [SafeBase API reference](https://docs.safebase.io/reference) for more details.

## Adding a data source

<SourceSetupIntro />

Create an API key in SafeBase with the `accounts:view` scope.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

All SafeBase tables are full refresh. Each sync replaces the contents of the table.

- **`access_requests`** - The SafeBase API doesn't support pagination or an "updated since" filter for access requests, so PostHog fetches every request on each sync.
- **`accounts`** - PostHog fetches accounts 100 per page. If a sync is interrupted, it resumes from the last page it reached.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

### Authorization errors

SafeBase returns the same error for an invalid API key and for a key that's missing the `accounts:view` scope. If the connection fails with an authorization error, create a new key with the `accounts:view` scope in SafeBase, then reconnect the source.

### Accounts table stops syncing

The SafeBase API lists at most 500 pages of accounts, which is 50,000 accounts at 100 per page. If your SafeBase organization has more accounts than that, PostHog can't read the rest. Instead of keeping an incomplete copy, the `accounts` sync fails and PostHog stops syncing that table. The `access_requests` table isn't affected.

<TroubleshootingLink />
