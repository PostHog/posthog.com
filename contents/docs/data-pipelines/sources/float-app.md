---
title: Linking Float as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: FloatApp
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Float connector syncs people, accounts, departments, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Float access token to automatically pull your Float resource-management data.

You can create an access token in Float under **Team Settings → Integrations → API**. The token has the same access as its account owner.

All streams sync via full refresh - Float's API exposes no server-side modified-since filter on its core resources.

You'll be asked for:

- **Access token**

## Sync modes

<SyncModes />

All Float tables are full refresh. Each sync replaces the contents of the table.

`reports_people` and `reports_projects` sync Float's per-person and per-project reports. PostHog requests each report one calendar month at a time over the last 12 months, so these tables hold one row per person or project per month. The `start_date` and `end_date` columns show which month a row covers. The per-project report includes scheduled, billable, and non-billable hours, but not logged hours. Use the `logged_time` table for logged hours.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the access token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
