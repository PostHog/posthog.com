---
title: Linking ChartMogul as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: ChartMogul
---

The ChartMogul connector syncs your subscription analytics data – such as customers, subscriptions, plans, invoices, activities, CRM records, and metrics – into PostHog. The [supported tables](#supported-tables) section lists all tables and their sync methods.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to ChartMogul.
3. Next, you need an API key from ChartMogul. You can find it in your [ChartMogul admin settings](https://app.chartmogul.com/#/admin/api). Copy the API key value.
4. Back in PostHog, enter the credentials and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using ChartMogul data in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
