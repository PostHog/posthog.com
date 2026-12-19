---
title: Linking Reverb as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Reverb
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Reverb connector syncs orders, listings, payouts, payments, refund requests, offers, conversations, received feedback, and promotional sales into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Reverb personal access token to pull your shop's orders, listings, payouts, payments, refund requests, offers, conversations, and feedback.

Create a token from **My Profile → API & Integrations** in your Reverb account, with the `read_listings`, `read_orders`, and `read_payouts` scopes. To sync offers, conversations, or received feedback, also add the `read_offers`, `read_messages`, or `read_feedback` scope. The token doesn't expire.

You'll be asked for:

- **Personal access token**

## Sync modes

<SyncModes />

Orders, Payouts, and RefundRequests support incremental sync. All other Reverb tables are full refresh.

## Configuration

<SourceParameters />

## Supported tables

The `SellerSales` table holds the promotional sales that your shop creates, whether active, upcoming, or ended. It comes from the Reverb `/api/sales/seller` endpoint and syncs with full refresh. Reverb-sponsored site-wide sales are not included.

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the personal access token is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
