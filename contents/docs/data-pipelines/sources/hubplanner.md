---
title: Linking Hub Planner as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Hubplanner
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Hub Planner connector syncs projects, resources, bookings, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Hub Planner API key to sync your resource-scheduling, project-planning and time-tracking data.

Generate a **Read Only** API key in Hub Planner under **Settings → API** (admin access required).

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

The `bookings` and `time_entries` tables support incremental sync on `updatedDate`. Each incremental sync fetches only the rows that changed since the last sync. Full refresh is also available for these two tables.

All other Hub Planner tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
