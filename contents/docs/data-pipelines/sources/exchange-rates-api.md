---
title: Linking Exchange Rates API as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: ExchangeRatesApi
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Exchange Rates API connector syncs foreign-exchange reference rates into PostHog, so you can analyze currency data alongside your product data.

## Prerequisites

You need an exchangeratesapi.io account with an access key. The free plan is restricted to the `EUR` base currency, and the `timeseries` table may not be available on every plan – a custom base currency requires a paid plan.

The `historical` table works on every plan, so it's the way to build a daily rate history on the free and basic plans. The free plan allows 100 requests per month, and `historical` makes one request per day of rates.

## Adding a data source

<SourceSetupIntro />

When linking Exchange Rates API, you'll need:

- **Access key** – create one in your [exchangeratesapi.io dashboard](https://exchangeratesapi.io/dashboard).
- **Base currency** – optional. Defaults to `EUR`. A custom base currency requires a paid plan.
- **Start date** – optional. The start date for the `timeseries` and `historical` backfills, in `YYYY-MM-DD` format. The `timeseries` table is capped at a 365-day range per request and backfills are chunked automatically. If you don't set a start date, `historical` reads the last 25 days. Each incremental `historical` sync reads at most 25 days, and a full refresh reads only the last 7 days. The earliest allowed date for `historical` is 1999-01-01.

## Sync modes

<SyncModes />

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Using the historical table

The `historical` table gives end-of-day rates per currency for each past day. It's opt-in, so it's off by default.

- It reads one day per request, up to yesterday. Today's rates are in the `latest` table.
- Use incremental sync on `date`. A full refresh reads only the last 7 days.
- One incremental sync reads at most 25 days, so a long backfill moves forward on each run.
- An incremental sync starts the day after the last synced day, so extra syncs on the same day make no requests.
- If a day fails after earlier days were read, the sync ends normally and keeps the data it read. The next sync starts at the failed day.

On the free plan (100 requests per month), sync `historical` once a day or less. The 25-day cap limits requests per sync, not per month.

## Troubleshooting

- If you see an authentication error, your access key may be invalid or revoked. Create a new key in your exchangeratesapi.io dashboard, then reconnect.
- If you see a permission error, your plan may not allow the request (for example a non-EUR base currency or the timeseries endpoint on the free plan). Upgrade your plan or adjust the source settings, then reconnect. If you're on the free plan and need a daily rate history, sync the `historical` table instead of `timeseries`.
- If you run out of your monthly request quota, sync the `historical` table less often or keep it on incremental sync.

<TroubleshootingLink />
