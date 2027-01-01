---
title: Linking Harvey as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Harvey
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Harvey connector syncs audit logs, usage history, query history, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Harvey API token to pull audit logs, usage and query history, client matters, and Vault project metadata.

Create an API token in Harvey workspace settings under **API Tokens** (if you don't see that section, ask your Harvey Customer Success Manager to enable API access).

Each token carries a per-endpoint permissions list - grant access for the endpoints you want to sync: audit logs, history exports, client matters, and Vault.

You'll be asked for:

- **API token**
- **Region**: choose between US (api.harvey.ai), EU (eu.api.harvey.ai) and AU (au.api.harvey.ai).

## Sync modes

<SyncModes />

Three Harvey tables support syncs that fetch only new rows:

| Table           | Sync modes             | Incremental field |
| --------------- | ---------------------- | ----------------- |
| `audit_logs`    | Append only            | `timestamp`       |
| `usage_history` | Incremental and append | `utc_time`        |
| `query_history` | Incremental and append | `utc_time`        |

Audit logs do not change after Harvey writes them, so `audit_logs` supports append-only sync, not incremental sync. The Harvey history APIs accept only timestamps from the last year, so the first sync of `usage_history` and `query_history` gets only the last year of events.

The other tables (`client_matters`, `vault_projects`, `vault_recycle_bin`, `vault_project_users`, `vault_project_files`, `vault_project_metadata`, `review_tables`, and `review_table_rows`) use full refresh. Each sync replaces the contents of these tables.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
