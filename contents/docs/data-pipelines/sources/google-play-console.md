---
title: Linking Google Play Console as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: GooglePlayConsole
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Google Play Console connector syncs crash rate, anr rate, excessive wakeup rate, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Sync Android vitals and error reporting from the Play Developer Reporting API: crash and ANR rates, excessive wakeups and stuck wakelocks, slow starts and slow rendering, low-memory kills, plus error issues, error reports, and the anomalies Play detects.

To connect, create a Google Cloud service account and enable the **Play Developer Reporting API** in its project. Then, in Play Console under **Users and permissions**, invite the service account's email and give it access to view app quality data.

To create the key, open the service account in Google Cloud under **IAM & Admin → Service accounts**, go to **Keys → Add key → Create new key**, and choose **JSON**. Upload the downloaded file below.

Leave the package names blank to sync every app the service account can see.

To also sync installs, ratings, crashes, store performance, and reviews from your monthly bulk reports, give the service account permission to view app information and download bulk reports for all apps. Then, in Play Console under **Download reports**, select **Copy Cloud Storage URI** and paste it into the **Bulk reports Cloud Storage URI** field.

You'll be asked for:

- **Google service account JSON key**

## Sync modes

<SyncModes />

The vitals metric tables support incremental sync on `date`, and `error_reports` supports incremental sync on `eventTime`. The other API tables are full refresh. Each sync replaces the contents of the table.

The bulk report tables are off by default. They support incremental sync on `_file_modified_at`, the time Cloud Storage last updated the report file. Play rewrites a month's file until the month closes. Each incremental sync reads only the files updated since the last sync and replaces the rows of those files. An app that you add to the package names gets its whole history on the next sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the google service account JSON key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.
- If a bulk report table fails because access is denied, the service account can't read your Play Console bulk reports. In Play Console, open **Users and permissions** and give the service account permission to view app information and download bulk reports for all apps.

<TroubleshootingLink />
