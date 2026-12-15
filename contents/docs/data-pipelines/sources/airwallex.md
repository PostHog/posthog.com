---
title: Linking Airwallex as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Airwallex
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Airwallex connector syncs financial transactions, deposits, payment intents, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Sync your Airwallex payments, payouts, balances, and billing data.

Create an API key under **Developer** then **API keys** in the Airwallex web app, and copy the client ID shown alongside it. The key needs read access to the resources you want to sync.

You'll be asked for:

- **Client ID**
- **API key**
- **Environment**: choose between Live and Demo.

## Sync modes

<SyncModes />

Most Airwallex tables support incremental and append-only sync. PostHog sends the last synced value as the time filter of the Airwallex API, so each sync fetches only new rows:

| Table                   | Incremental field |
| ----------------------- | ----------------- |
| `FinancialTransactions` | `created_at`      |
| `Deposits`              | `created_at`      |
| `PaymentIntents`        | `created_at`      |
| `PaymentAttempts`       | `created_at`      |
| `Refunds`               | `created_at`      |
| `Customers`             | `created_at`      |
| `Settlements`           | `settled_at`      |
| `Beneficiaries`         | `created_at`      |
| `Transfers`             | `created_at`      |
| `GlobalAccounts`        | `created_at`      |
| `Invoices`              | `created_at`      |
| `Subscriptions`         | `created_at`      |
| `BillingCustomers`      | `created_at`      |
| `PaymentDisputes`       | `updated_at`      |
| `CreditNotes`           | `created_at`      |
| `Conversions`           | `created_at`      |

`PaymentDisputes` syncs on `updated_at`, so incremental syncs also get disputes that change stage or status after they are created. The Airwallex API returns only 31 days of conversions for each request, so PostHog reads `Conversions` in windows of 31 days.

The other tables (`SubscriptionItems`, `InvoiceLineItems`, `Products`, and `Prices`) use full refresh, because their Airwallex endpoints don't have a time filter. Each sync replaces the contents of these tables.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
