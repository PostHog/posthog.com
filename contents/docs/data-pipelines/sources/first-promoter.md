---
title: Linking FirstPromoter as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: FirstPromoter
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The FirstPromoter connector syncs commissions, payouts, promo codes, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Import promoters, referrals, commissions, payouts and promo codes from your FirstPromoter affiliate program.

Find your API key and account ID in FirstPromoter under **Settings > Integrations > Manage API keys**.

You'll be asked for:

- **API key**
- **Account ID**

## Sync modes

<SyncModes />

The `commissions` table supports incremental sync on `created_at`. All other FirstPromoter tables are full refresh. Each full refresh sync replaces the contents of the table.

A commission can change after FirstPromoter creates it. For example, its status, its paid state, or its payout can change. Thus, each incremental sync of `commissions` reads the last 30 days again, so that these changes get to PostHog. If your commissions can stay pending for more than 30 days, increase the lookback window in the sync settings of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
