---
title: Linking Scarf as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Scarf
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Scarf connector syncs your open source package downloads, tracking pixel views, and the companies that Scarf matches to them into PostHog, so you can analyze open source adoption alongside your product data.

## Prerequisites

You need a [Scarf](https://scarf.sh/) account and an API token. Copy the token from your [Scarf account settings](https://app.scarf.sh/account).

The event and company tables use Scarf data exports. Scarf exports need:

- A Scarf **Basic** or **Premium** plan.
- A **member** role or higher in the Scarf organization.
- Export runs left in your Scarf organization. Each day of events that PostHog syncs uses one export run.

The other tables (`packages`, `tracking_pixels`, `collections`, `organization_members`, `package_domains`, and `package_routes`) come from the Scarf list API and do not use export runs.

## Adding a data source

<SourceSetupIntro />

When linking Scarf, you'll need:

- **API token** – the API token from your Scarf account settings.

- **User or organization name** – the owner of your packages and tracking pixels in Scarf, for example `my-org`. Enter the name only, without a URL or slashes.

- **Days of event history to import first** (optional) – how many days of history the first sync imports for the event and daily tables. The default is 31 days, and the maximum is 3650 days. Each day uses one Scarf export run, so a longer history uses more runs.

## Sync modes

<SyncModes />

These tables support incremental sync. PostHog merges their rows on the primary key, because Scarf exports can send the same row more than one time:

- `package_events` and `tracking_pixel_events` sync incrementally on the `time` field. PostHog exports one day at a time and exports the current day again on the next sync, because the current day is not complete.
- `company_package_rollup`, `company_pixel_rollup`, and `daily_aggregates` sync incrementally on the `date` field. PostHog reads the last synced day again on the next sync, because that day can be partial.

A full refresh of an event table exports the full history window again on each sync, and each day uses an export run. Use incremental sync for these tables.

All other tables use full refresh only:

- `packages`, `tracking_pixels`, and `collections` come from their Scarf list endpoints.
- `organization_members` lists the members of the organization and their roles. It has rows only when the owner is an organization, not a user.
- `package_domains` syncs the custom domains of each row in the `packages` table. Each row has a `package_id` column.
- `package_routes` syncs the download routes of each file package in the `packages` table. Each row has a `package_id` column.
- `company_rollup` lists the companies that Scarf matched to your package and pixel activity in the last month, with their funnel stage.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

These errors come from Scarf:

- **Scarf rejected your API token** – create a new token in Scarf, then reconnect the source.
- **Scarf couldn't find that account or organization** – make sure that the user or organization name is correct.
- **Scarf refused the export** – make sure that your Scarf organization has a Basic or Premium plan, and that the token user has a member role or higher.
- **Your Scarf organization has no export runs left** – add export runs in Scarf, then sync again.

<TroubleshootingLink />
