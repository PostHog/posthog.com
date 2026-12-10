---
title: Linking Fullstory as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Fullstory
---

The Fullstory connector syncs your Fullstory users, segments, sessions, events, and datasets into the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Fullstory.
3. You need an API key from Fullstory. Create one in Fullstory under **Settings** > **Integrations & API Keys** > **API Keys**. A key with the **Viewer** permission level can sync the `users` and `segments` tables. The `sessions` table needs the **Admin** or **Architect** level. The `events` table needs the Segment Export add-on on your Fullstory plan.
4. Back in PostHog, paste the API key and click **Next**.
5. _Optional:_ Add a prefix to your table names.
6. Select the tables you want to sync, set the sync frequency, then click **Import**.

Once the sync is complete, you can start using Fullstory data in PostHog.

## Sync limitations

- The `users`, `segments`, `sessions`, and `datasets` tables are full refresh only. Fullstory's listing APIs don't have an "updated since" filter, so each sync reloads all data.
- The `sessions` table contains sessions of identified users only. Fullstory lists sessions for each user by the user ID, so sessions of anonymous users aren't synced.
- The `events` table comes from a Fullstory segment export of the built-in "Everyone" segment. It supports append-only incremental sync on `EventStart`. Export rows don't have a unique event ID, so PostHog appends new rows and doesn't merge them with existing rows.
- The first sync of the `events` table imports the last 90 days of events. Events older than 90 days aren't imported. Each sync leaves out events from the last hour, because Fullstory can still be processing them. A later sync imports them.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
