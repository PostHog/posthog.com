---
title: Linking MailerLite as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: MailerLite
---

The MailerLite connector pulls your MailerLite email marketing data into the PostHog Data Warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to MailerLite.
3. You need a MailerLite API key, which you can create in your [MailerLite integrations settings](https://dashboard.mailerlite.com/integrations/api).
4. Back in PostHog, enter the key in the `API key` field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using MailerLite data in PostHog.

## Sync methods

The MailerLite API has no server-side timestamp filter on its list endpoints. Thus, a scheduled sync of a MailerLite table is always a **full refresh**, which reloads all data on each sync.

The `subscribers` table can also sync by **webhook**. When you select the webhook sync method, PostHog registers a MailerLite webhook for subscriber events with your API key. MailerLite then sends subscriber changes (for example, created, updated, unsubscribed, and group changes) to PostHog as they occur. MailerLite returns the webhook signing secret only once, when the webhook is created. If automatic registration fails, PostHog shows the steps to create the webhook manually.

The [supported tables](#supported-tables) list below shows every table and the sync methods it supports.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
