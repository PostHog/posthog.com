---
title: Linking Kong Inc. (Kong Konnect) as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: KongKonnect
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Kong Inc. (Kong Konnect) connector syncs API request logs, daily service metrics, gateway entities, API products, Service Catalog scorecards, Metering & Billing data, AI Cost Management usage and budgets, and Dev Portal resources into the PostHog data warehouse. You can then analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter a Kong Konnect access token to pull your gateway's Advanced Analytics API request logs.

Create a **Personal Access Token** under **Konnect → Personal access tokens**, or a **System Account access token** for a service identity. Either is sent as a bearer token.

Pick the **region** that matches your Konnect organization's geo - the analytics API is region-specific.

How far back the initial sync can reach depends on your Konnect plan's Advanced Analytics data retention.

You'll be asked for:

- **Access token**: for example `kpat_...`.
- **Region**: choose between US (us.api.konghq.com), EU (eu.api.konghq.com), Australia (au.api.konghq.com), Middle East (me.api.konghq.com), India (in.api.konghq.com) and Singapore (sg.api.konghq.com).

## Sync modes

<SyncModes />

Most Kong Inc. (Kong Konnect) tables are full refresh, because their endpoints have no timestamp filter. Each sync replaces the contents of the table. These tables can also sync incrementally:

- `api_requests` – incremental on `request_start`.
- `daily_service_metrics` – incremental on `day`. Each sync reads the last synced day again, because that day can still be in progress. The first sync reads at most the last 31 days, because the metrics API rejects older dates.
- `ai_usage_events` – incremental on `time`. Each sync reads the last hour again, because Konnect accepts events up to one hour late. Only a full refresh picks up an event that arrives later than that.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the access token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
