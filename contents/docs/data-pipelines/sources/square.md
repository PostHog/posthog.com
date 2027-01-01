---
title: Linking Square as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Square
---

The Square connector syncs payments, refunds, customers, locations, catalog, orders, inventory, payouts, and invoices data from your Square account into PostHog.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.

2. Click **+ New source** and then click **Link** next to Square.

3. You need a Personal Access Token from Square. In the [Square Developer Dashboard](https://developer.squareup.com/apps), open your application (or create one) and navigate to **Credentials**. Copy your **Personal Access Token**.

   Grant the following read permissions for the data you want to sync:

   - `PAYMENTS_READ` – payments and refunds
   - `CUSTOMERS_READ` – customers
   - `MERCHANT_PROFILE_READ` – locations, and also orders, payouts, payout entries, and invoices, which PostHog reads per location
   - `ITEMS_READ` – catalog
   - `ORDERS_READ` – orders
   - `INVENTORY_READ` – inventory counts and inventory changes
   - `PAYOUTS_READ` – payouts and payout entries
   - `INVOICES_READ` – invoices

4. Back in PostHog, paste the access token into the **Access token** field and select your **Environment**:

   - **Production** – for live Square data (`connect.squareup.com`)
   - **Sandbox** – for test data (`connect.squareupsandbox.com`)

5. Click **Next**. Select the tables you want to sync and configure the sync method and frequency. Click **Import**.

Once the syncs are complete, you can start using Square data in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync methods

The `payments`, `refunds`, and `inventory_changes` tables support incremental syncing using `created_at` as the replication key. This means only new records are fetched on each sync.

The `inventory_counts` table supports incremental syncing using `calculated_at` as the replication key.

The `orders` table supports incremental syncing using `updated_at` as the replication key, so edited orders sync again. It does not support append-only syncs, because Square's filter includes its start value and an append sync would write the last order again on each sync.

The `customers`, `locations`, and `catalog` tables sync via full table refresh only. Square's API doesn't expose a server-side time filter for these resources on their GET endpoints.

The `payouts`, `payout_entries`, and `invoices` tables also sync via full table refresh only. A payout can change status after Square creates it, and payout entries and invoices have no time filter.

> **Note:** The `catalog` table includes items, categories, taxes, and other catalog objects from your Square account.
