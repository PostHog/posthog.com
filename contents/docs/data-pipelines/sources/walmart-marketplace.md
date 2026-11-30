---
title: Linking Walmart Marketplace as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: WalmartMarketplace
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Walmart Marketplace connector syncs orders, returns, and the payment reconciliation report (sales, refunds, commissions, fees, and adjustments) from a US Walmart Marketplace seller account into the PostHog data warehouse. Use it to analyze your marketplace sales and payouts alongside your product data.

The Walmart Marketplace source is in beta. Disputes and chargebacks aren't included because Walmart has no public API for them.

## Prerequisites

You need a US Walmart Marketplace seller account and an API key:

1. In Seller Center, open **API Integration**, then **API Key Management**.
2. In the Walmart Developer Portal, copy the client ID and client secret of your personal key pair.

The key needs access to orders, returns, and reports.

## Adding a data source

<SourceSetupIntro />

When linking Walmart Marketplace, you'll need:

- **Client ID**: the client ID of your personal key pair.
- **Client secret**: the client secret of your personal key pair.

PostHog checks these credentials by requesting an access token from Walmart.

## Sync modes

<SyncModes />

All Walmart Marketplace tables support incremental sync and full refresh. Each table merges on its primary key, so append sync isn't available.

| Table                   | Primary key                 | Incremental field | Notes                                                                                                                                                                                           |
| ----------------------- | --------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orders`                | `purchaseOrderId`           | `orderDate`       | Includes seller-fulfilled, Walmart Fulfillment Services (WFS), and 3PL-fulfilled orders. Incremental syncs request orders modified since the last sync, so status changes update existing rows. |
| `returns`               | `returnOrderId`             | `returnOrderDate` | Incremental syncs request returns modified since the last sync, so refunds and status changes update existing rows.                                                                             |
| `reconciliation_report` | `report_date`, `row_number` | `report_date`     | One row per line of Walmart's payment reconciliation report. Each incremental sync re-reads the newest report in case Walmart added rows to it.                                                 |

Walmart only serves about 180 days of order history, so older orders aren't imported.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **Authorization (401) or token errors**: Walmart rejected your API key. Check the client ID and client secret in the Walmart Developer Portal, then reconnect the source.
- **403 Forbidden on a table**: your API key can't read that table. Give the key access to orders, returns, and reports in the Walmart Developer Portal.
- **The `orders` table fails with more than 10,000 orders in a single hour**: Walmart's orders API can't return more than 10,000 orders for one hour, so the `orders` table can't sync for that account.

<TroubleshootingLink />
