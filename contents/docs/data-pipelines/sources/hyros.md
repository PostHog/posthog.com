---
title: Linking Hyros as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Hyros
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Hyros connector syncs leads, sales, calls, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

See the [Hyros API documentation](https://api-docs.hyros.com) for how to create the credentials this source needs.

You'll be asked for:

- **API key**: find this in Hyros under Settings > Profile.

## Sync modes

<SyncModes />

Most Hyros tables use full refresh. Each sync replaces the contents of the table. The following tables also support incremental sync:

- `Leads` on `lastUpdatedDate`
- `Sales` and `Calls` on `creationDate`
- `Subscriptions` on `startDate`
- `SaleConversionPaths` and `CallConversionPaths` on `creationDate`

All other tables are full refresh only, including `LeadConversionPaths`, `LeadClicks`, `LeadJourneys`, and `Carts`.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
