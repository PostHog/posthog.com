---
title: Linking Perform Media as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PerformMedia
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Perform Media connector syncs daily campaign, ad group, ad, and keyword reports from the [Perform Media](https://performmedia.com) Reports API into the PostHog data warehouse. Each row has spend, impressions, clicks, conversions, conversion value, CPC, CPM, and CPA for one day, so you can compare ad spend with what those visitors do in your product.

## Prerequisites

You need a Perform Media advertiser account and a Reports API access token for it. Perform Media doesn't offer self-serve tokens, so ask your Perform Media account manager for one.

## Adding a data source

<SourceSetupIntro />

When linking Perform Media, you need:

- **Access token** – the Reports API bearer token from your Perform Media account manager

One token reads one advertiser account. To sync several accounts, add one Perform Media source per account's token.

## Sync modes

<SyncModes />

Every Perform Media table holds one row per day per campaign, ad group, ad, or matched search term. They support incremental sync on `date`, and full refresh.

The first sync reads the last year of data, the longest the Reports API allows. Each incremental sync reads the last 14 days again, so conversions attributed after a day was first synced still land. You can change that window per table in its sync settings.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

The Reports API has no keyword dimension, so `keyword_report_daily` reports by matched search term and keyword match type (Broad, Phrase, or Exact) instead.

## Troubleshooting

- **Perform Media rejected the access token** – the token is wrong, expired, or revoked. Ask your Perform Media account manager for a new one, then reconnect the source.
- **A sync fails with `400 Client Error: Bad Request`** – Perform Media rejected the report request PostHog sent. Contact PostHog support and include the name of the table that failed.

<TroubleshootingLink />
