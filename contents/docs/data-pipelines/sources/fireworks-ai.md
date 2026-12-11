---
title: Linking Fireworks AI as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: FireworksAI
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Fireworks AI connector syncs models, datasets, deployments, stored responses, usage and billing data, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Fireworks AI API key and account ID to sync your models, datasets, deployments and their shape versions, fine-tuning jobs, batch inference jobs, evaluations, stored responses, accounts, account users, token and spend usage, and daily billing summary.

You can find or create an API key in your [Fireworks AI account settings](https://app.fireworks.ai/settings/users/api-keys). Your account ID is shown in your account settings and in every resource name (`accounts/<account-id>/...`).

You'll be asked for:

- **API key**
- **Account ID**: for example `my-account`.

## Sync modes

<SyncModes />

Most Fireworks AI tables are full refresh. Each sync replaces the contents of the table.

`account_usage` and `billing_summary` support incremental sync on `startTime`, so each run only requests the days it hasn't loaded yet. The first sync loads the past year. Fireworks keeps restating a day's usage until that day closes, so every run re-reads the most recent day and merges the updated numbers into the existing rows.

`responses` only contains responses created with `store` enabled. Fireworks keeps stored responses for up to 30 days and may remove them sooner, so the table reflects what Fireworks currently stores rather than a full history.

`deployment_shape_versions` only includes versions of deployment shapes your account owns. Shapes owned by Fireworks itself aren't synced.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
