---
title: Linking Invoiced as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Invoiced
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Invoiced connector syncs customers, invoices, payments, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Invoiced API key to pull your accounts receivable and billing data.

You can create an API key under **Settings → Developers → API Keys** in [Invoiced](https://www.invoiced.com). The key grants read access to your customers, invoices, payments, credit notes, estimates, subscriptions, and billing catalog.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

These tables support incremental sync on `updated_at`: `customers`, `invoices`, `payments`, `credit_notes`, `estimates`, `subscriptions`, `items`, `plans`, `coupons`, and `tax_rates`. Each incremental sync gets only the rows that changed since the last sync.

These tables are full refresh only, because the Invoiced API has no filter for changed rows: `tasks`, `credit_balance_adjustments`, `events`, `notes`, `contacts`, `pending_line_items`, and `payment_plans`. Each sync replaces the contents of the table.

PostHog does not sync `contacts`, `pending_line_items`, and `payment_plans` by default. These tables make one API request for each customer or invoice. Turn them on when you need them.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
