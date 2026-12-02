---
title: Linking Fastly as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Fastly
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Fastly connector syncs your services and their configuration, the account audit log, your customer account and its users, and traffic metrics into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Fastly API token to automatically pull your Fastly account and service configuration.

You can create an API token in your [Fastly account settings](https://manage.fastly.com/account/personal/tokens).

A read-only token with **global** scope is sufficient to sync every table.

You'll be asked for:

- **API token**

## Sync modes

<SyncModes />

Fastly tables support these sync modes:

| Tables                                                                                             | Sync mode                   |
| -------------------------------------------------------------------------------------------------- | --------------------------- |
| `historical_stats`, `origin_inspector`, `domain_inspector`, `ai_usage_metrics`, `platform_metrics` | Incremental on `start_time` |
| `events`                                                                                           | Incremental on `created_at` |
| All other tables                                                                                   | Full refresh                |

Fastly revises recently reported metrics, so each incremental sync of a metrics table re-reads the last three days of buckets. Append-only sync isn't offered for Fastly tables.

### Tables that are off by default

These tables are off by default because they depend on paid Fastly upgrades or separate products. Enable them in the table list if your account has the feature:

- `origin_inspector` - requires the Origin Inspector upgrade, enabled per service
- `domain_inspector` - requires the Domain Inspector upgrade, enabled per service
- `ai_usage_metrics` - requires Fastly AI Runtime Control
- `platform_metrics` - reads Fastly's Metrics v2 API, which Fastly labels as beta

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.
- If `origin_inspector` or `domain_inspector` syncs no rows, no service in your account likely has that Inspector upgrade enabled. PostHog skips services without the upgrade.

<TroubleshootingLink />
