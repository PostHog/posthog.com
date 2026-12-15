---
title: Linking CoinGecko as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: CoinGecko
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The CoinGecko connector pulls cryptocurrency market data into the PostHog Data warehouse, so you can analyze it alongside your product data.

## Prerequisites

You need a CoinGecko account so you can create an API key, either a free Demo key or a paid Pro key.

## Adding a data source

<SourceSetupIntro />

When linking CoinGecko, you'll need:

- **Plan** – choose the plan that matches your key. Demo (free) keys use the `x-cg-demo-api-key` header and Pro (paid) keys use the `x-cg-pro-api-key` header, and they use different hosts.
- **API key** – create a key in your [CoinGecko developer dashboard](https://www.coingecko.com/en/developers/dashboard).

## Sync modes

<SyncModes />

Most CoinGecko tables use full refresh. The following chart tables support incremental sync on `timestamp`:

- `coins_market_chart`
- `coins_ohlc`
- `exchanges_volume_chart`
- `global_market_cap_chart`
- `fear_and_greed_chart`

Each incremental sync reads the most recent synced day again, because CoinGecko changes the values for the current day. The `exchanges_volume_chart` table also reads the 2 days before it again, because CoinGecko changes exchange volume for up to 2 days. These tables use merge for incremental sync, so a new value replaces the old row for the same primary key. Append is not available for these tables.

The `exchanges_volume_chart`, `global_market_cap_chart`, and `fear_and_greed_chart` tables need a Pro key on the Analyst plan or above.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If you see an authentication error, your CoinGecko API key may be invalid or revoked. Create a new key of the matching plan in your CoinGecko dashboard, then reconnect.
- CoinGecko enforces tight per-minute rate limits and monthly credit caps, especially on the Demo plan, so large tables may take a while to sync.

<TroubleshootingLink />
