---
title: Linking HitPay as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Hitpay
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The HitPay connector syncs payment requests, charges, subscription plans, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Connect your HitPay account using an API key to sync payment requests, charges, subscription plans, customers, and recurring billing. Find your key in the HitPay dashboard under **Settings** > **Payment Gateway**.

You'll be asked for:

- **API key**
- **Environment**: choose between Production (api.hit-pay.com) and Sandbox (api.sandbox.hit-pay.com).

## Sync modes

<SyncModes />

Most HitPay tables are full refresh. Each sync replaces the contents of the table. The `charges` table syncs incrementally on `created_at`, and the `balance_transactions` table syncs incrementally on `datetime`.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
