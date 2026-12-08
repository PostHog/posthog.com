---
title: Linking Scalr as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Scalr
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Scalr connector syncs your Terraform and OpenTofu infrastructure data – environments, workspaces, runs, tags, cost estimates, and policy checks – into PostHog, so you can analyze infrastructure-as-code activity alongside your product data.

## Prerequisites

You need a [Scalr](https://www.scalr.com/) account with API access. Create a service account token in Scalr with read access to environments, workspaces, and runs.

To create a token, go to **Account scope > IAM > Service accounts** in Scalr and generate a new token with the required permissions.

## Adding a data source

<SourceSetupIntro />

When linking Scalr, you'll need:

- **Scalr hostname** – the public hostname of your Scalr account (e.g., `example.scalr.io`).

- **Account ID** – your Scalr account ID (e.g., `acc-example`). Find this in your Scalr account settings.

- **API token** – a service account token with read access to environments, workspaces, and runs.

## Sync modes

<SyncModes />

The `workspaces` table supports incremental sync using the `updated_at` field. All other tables use full refresh only:

- `environments`, `users`, `tags`, and `account_users` come from their Scalr list endpoints.
- `runs` uses full refresh because a run's status changes after the run is created.
- `plans`, `cost_estimates`, and `policy_checks` are extracted from the run list because the Scalr API only exposes them per-run, not as standalone list endpoints. Each row includes a `run_id` column linking it back to the parent run.
- `state_versions` syncs the state versions of each row in the `workspaces` table, because the Scalr API requires a workspace filter. PostHog removes the state file and the values of sensitive outputs from each row.
- `drifted_workspaces` syncs the drift report of each row in the `environments` table, because Scalr only has drift reports per environment. Each row has a `workspace_id` column.
- `resource_usages` syncs the resource usage report for the account of your API token.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

<TroubleshootingLink />
