---
title: Linking NewsData.io as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: NewsData
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The NewsData.io connector syncs latest, archive, crypto, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your NewsData.io API key to pull news articles.

You can find your API key on your [NewsData.io dashboard](https://newsdata.io/dashboard).

Page size and daily request credits are determined by your NewsData.io plan.

You'll be asked for:

- **API key**: for example `pub_...`.

## Sync modes

<SyncModes />

The `archive`, `crypto`, and `market` tables support incremental and append-only sync on `pubDate`. Each sync fetches only the articles that were published since the last sync. The first incremental sync fetches the last 30 days of articles.

The `crypto_count` and `market_count` tables hold the number of articles for each day (UTC). They support incremental sync on `dateTime`, but not append-only sync, because the count for the current day changes until the day ends. The first sync and each full refresh fetch the last 30 days. These tables are off by default, and they need a paid NewsData.io plan.

The `latest` and `sources` tables use full refresh, because their NewsData.io endpoints don't have a date filter. Each sync replaces the contents of these tables.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
