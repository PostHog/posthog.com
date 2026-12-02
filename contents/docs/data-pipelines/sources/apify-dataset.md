---
title: Linking Apify Dataset as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: ApifyDataset
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Apify Dataset connector syncs the rows of an Apify dataset into PostHog, so you can analyze the output of your Apify Actors and web scrapers alongside your product data. It also syncs account-level data, including Actor runs, builds, tasks, schedules and their logs, datasets, request queues, key-value stores, and monthly usage.

## Prerequisites

You need an Apify account with an API token that has read access to the dataset's storage, and the ID of the dataset you want to import. The same token reads the account-level tables, such as runs, schedules, and key-value stores.

## Adding a data source

<SourceSetupIntro />

When linking Apify Dataset, you'll need:

- **API token** – create one in your [Apify account settings](https://console.apify.com/settings/integrations). The token needs read access to the dataset's storage. PostHog uses the same token to sync the account-level tables.
- **Dataset ID** – find it in the [Apify Console](https://console.apify.com/storage/datasets), or use the `username~dataset-name` shorthand.

## Sync modes

<SyncModes />

The `actor_runs` table can sync incrementally on the run start time. All other tables are full refresh only and are re-imported on every sync. The `dataset_items` and `schedule_logs` tables have no primary key, so PostHog replaces their contents on every sync instead of merging rows.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If your API token is invalid or has expired, create a new token in your Apify account settings, then reconnect.
- If your token cannot access the dataset, use a token with read access to the dataset's storage, then reconnect.
- If the dataset could not be found, check that the dataset ID is correct and the token can access it.

<TroubleshootingLink />
