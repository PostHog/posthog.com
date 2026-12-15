---
title: Linking Mux as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Mux
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Mux connector syncs data from Mux Video and Mux Data into the PostHog Data warehouse, so you can analyze your assets, live streams, uploads, and video views alongside your product data.

## Prerequisites

You need a Mux account with admin access so you can create an access token. Tokens are scoped to a single Mux environment.

## Adding a data source

<SourceSetupIntro />

When linking Mux, you'll need:

- **Access Token ID** – create an access token under [Settings → Access Tokens](https://dashboard.mux.com/settings/access-tokens) in your Mux dashboard.
- **Secret Key** – shown alongside the Access Token ID when you create the token. Grant these read permissions:
  - **Mux Video** (read) for assets, live streams, uploads, playback restrictions, transcription vocabularies, and delivery usage.
  - **Mux Data** (read) for video views, errors, aggregate metrics, metric timeseries and breakdowns, dimensions, and incidents.
  - **Mux System** (read) for signing keys.

## Sync modes

<SyncModes />

Two Mux tables support incremental sync:

- `video_views` uses `view_end` as the incremental field.
- `delivery_usage` uses `timeframe_start` as the incremental field.

All other Mux tables are full refresh only, because the API exposes no incremental sync filter for them.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If you get an authorization error, your Mux access token is invalid or has been revoked. Create a new access token in your Mux dashboard, then reconnect.
- If you get a permission error, your access token is missing the read permissions needed to sync this data. Grant Mux Video, Mux Data, and Mux System read access, then reconnect.

<TroubleshootingLink />
