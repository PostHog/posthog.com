---
title: Linking Grafana Cloud k6 as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: K6Cloud
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Grafana Cloud k6 connector syncs test runs, projects, load tests, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Grafana Cloud k6 API token and stack ID to pull your load testing data.

Create a Personal API token (or use a Grafana Stack API token) and find your stack ID under **Testing & synthetics → Performance → Settings** in Grafana Cloud.

You'll be asked for:

- **API token**: for example `Personal or Stack API token`.
- **Stack ID**: for example `12345`.

## Sync modes

<SyncModes />

- The `test_runs` table supports incremental sync on the `created` field.
- The `test_run_metrics` and `test_run_labels` tables support incremental sync on the `test_run_created` field. Each incremental sync reads the test runs from the last day again, so it gets the metrics and labels of runs that were still running at the previous sync. These tables merge rows by primary key and do not support append. They are off by default and use the k6 v5 metrics API.
- The `projects`, `load_tests`, `schedules`, `load_zones`, `labels`, and `test_run_distribution` tables use full refresh sync. Each full refresh sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
