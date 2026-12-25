---
title: Linking Lexware Office as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: LexwareOffice
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Lexware Office (formerly lexoffice) connector syncs contacts, articles, vouchers, invoices, credit notes, quotations, payments, and more into the PostHog data warehouse, so you can analyze your bookkeeping data alongside your product data.

The Lexware Office source is in beta.

## Prerequisites

A Lexware Office API key that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

You can create an API key in [Lexware Office](https://app.lexware.de/addons/public-api). Give the key read access to contacts, articles, the voucher list, and each document and payment type that you want to sync.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

All Lexware Office tables are full refresh. Each sync replaces the contents of the table.

The `invoices`, `credit_notes`, `quotations`, `delivery_notes`, `order_confirmations`, `down_payment_invoices`, `vouchers`, and `payments` tables depend on the voucher list. For each of these tables, PostHog first reads the matching vouchers from the voucher list. Then it makes one request for each voucher. These tables can take longer to sync than the other tables.

The `payments` table contains payment data for invoices, down payment invoices, credit notes, and bookkeeping vouchers. Credit notes that are linked to an invoice have no payment data of their own, so PostHog skips them.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Limitations

The Lexware Office API can return a maximum of 10,000 records from a list. If a table, or the voucher list for a dependent table, has 10,000 or more records, the sync for that table fails with an error. The other tables continue to sync.

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table fails with a permission error, the API key cannot read that data. Give the key read access to the table's data type, then reconnect the source.
- If a table fails with a message about the 10,000-record search limit, the table is too large for this source. See [limitations](#limitations).

<TroubleshootingLink />
