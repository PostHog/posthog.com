---
title: Linking Lob as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Lob
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Lob connector syncs your direct mail data from [Lob](https://www.lob.com/) into PostHog. This includes letters, postcards, checks, campaigns, and QR code scans, so you can analyze your mail campaigns alongside your product data.

## Prerequisites

You need a Lob account and a **secret** API key. Lob secret keys start with `live_` or `test_`. Publishable keys only give access to address verification, so PostHog cannot use them.

Lob keeps Test and Live data separate. A `test_` key only syncs Test data, and a `live_` key only syncs Live data. Connect the key for the environment that you want to analyze.

## Adding a data source

<SourceSetupIntro />

When linking Lob, you'll need:

- **Secret API key** – a secret key from the [API keys page of your Lob dashboard](https://dashboard.lob.com/settings/api-keys).

## Sync modes

<SyncModes />

These tables support incremental and append-only sync on the `date_created` field:

- `letters`, `postcards`, `snap_packs`, `booklets`, `checks`, and `self_mailers` – your mailpieces.
- `billing_groups` – the billing groups of your account.

A mailpiece can change after Lob creates it, for example when Lob adds tracking events. An incremental sync only gets new rows, so it does not update older rows. Use a full refresh if you need these changes.

All other tables use full refresh only, because the Lob API cannot return them in order of creation date:

- `addresses`, `bank_accounts`, `templates`, `campaigns`, `cards`, `uploads`, and `links`.
- `qr_code_analytics` – one row for each mailpiece with a QR code. Lob adds scans to old rows, so a full refresh is the only way to get new scans. The primary key is `resource_id`.
- `template_versions` – the versions of each row in the `templates` table. Each row has a `template_id` column.
- `card_orders` – the orders of each row in the `cards` table. Each row has a `card_id` column.

These tables are off by default, because Buckslips and Informed Delivery are add-ons for letter campaigns. Turn them on if you use these add-ons:

- `buckslips` – your buckslips.
- `buckslip_orders` – the orders of each row in the `buckslips` table. Each row has a `buckslip_id` column.
- `informed_delivery_campaigns` – your Informed Delivery campaigns.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

These errors come from Lob:

- **Your Lob API key is invalid or has been revoked** – create a new secret API key in your Lob dashboard, then reconnect the source.
- **Your Lob API key does not have access to this resource** – make sure that you use a secret key, not a publishable key. Then reconnect the source.
- **Lob rejected the request to list cards as unprocessable** – the Cards feature is usually not available on your Lob plan. Turn off the `cards` and `card_orders` tables.

<TroubleshootingLink />
