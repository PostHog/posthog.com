---
title: Linking Checkly as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Checkly
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Checkly connector syncs your synthetic monitoring data – checks, check groups, alert channels, check statuses, check results, alerts, alert notifications, daily check reports, and status page incidents – into PostHog, so you can analyze uptime, performance, and alerting alongside your product data.

## Prerequisites

You need a [Checkly](https://www.checklyhq.com/) account with an API key and your account ID.

- **API key** – create one in [User Settings → API Keys](https://app.checklyhq.com/settings/user/api-keys).
- **Account ID** – find it in [Account Settings → General](https://app.checklyhq.com/settings/account/general). It's a UUID.

## Adding a data source

<SourceSetupIntro />

When linking Checkly, you'll need:

- **API key** – the key you created in your Checkly user settings.
- **Account ID** – the UUID from your Checkly account settings.

## Sync modes

<SyncModes />

Most Checkly tables use full refresh. The following tables support incremental sync:

- `check_results` – using `created_at`
- `check_alerts` – using `created_at`
- `alert_notifications` – using `timestamp`
- `check_reports` – using `bucketStart`

These tables re-read some overlapping rows on each sync, especially `check_reports`. Use incremental (merge) mode rather than append for them to avoid duplicate rows.

## Check results

The `check_results` table syncs individual check runs – including final results and retry attempts – for all currently listed checks. A few things to note:

- **30-day history** – Checkly retains results for up to 30 days, so each sync covers that window at most.
- **Incremental sync** – when enabled, subsequent syncs fetch only results newer than the last watermark, reducing the amount of data transferred.
- **Deleted checks** – results for checks that have been deleted from Checkly are not discovered.
- **Excluded fields** – raw logs, request payloads, and result assets are not synced. Only run metrics and status fields are included.

## Alerts and alert notifications

The `check_alerts` table syncs alerts triggered by your checks, and the `alert_notifications` table syncs the deliveries of those alerts to your alert channels.

- **30-day history** – each sync covers up to the last 30 days.
- **Incremental sync** – `check_alerts` uses `created_at` and `alert_notifications` uses `timestamp` as the incremental field.
- **Request range limits** – Checkly limits each request to a 6-hour range for alerts and a 24-hour range for notifications, so the sync walks consecutive time windows. Initial syncs make many requests and may take longer.
- **Excluded fields** – alert errors, alert configs, and notification results are not synced because they can contain URLs, response bodies, or channel secrets such as webhook URLs.

## Check reports

The `check_reports` table syncs Checkly reporting data with one row per check per UTC day.

- **90-day history** – the initial sync covers up to the last 90 days.
- **Metrics** – each row includes the success ratio and the average, p95, and p99 response times for that day.
- **Latest day refresh** – each sync re-reads the most recent day from UTC midnight, so the partial current-day row is replaced with updated values.

## Status pages

The `status_pages`, `status_page_incidents`, and `status_page_incident_updates` tables sync your Checkly status pages, the incidents on each page (with `statusPageId`), and the updates posted to each incident (with `incidentId`). These tables use full refresh and read the newer (v3) Checkly status pages.

## Data sanitization

For security, the connector excludes sensitive fields before data reaches PostHog. This includes inline authentication, request bodies, environment variables, executable scripts, URLs, and secret-bearing alert channel configuration. Only explicitly approved safe fields are synced for `checks`, `check_groups`, `alert_channels`, `check_alerts`, and `alert_notifications`.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an API key error, your key may be invalid or revoked. Create a new one in [Checkly user settings](https://app.checklyhq.com/settings/user/api-keys) and reconnect.
- If the connection fails with an account access error, double-check that the account ID matches the account the API key belongs to.

<TroubleshootingLink />
