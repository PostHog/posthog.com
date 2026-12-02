---
title: Linking Paddle as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Paddle
---

The Paddle connector syncs customers, discounts, discount groups, prices, products, subscriptions, transactions, adjustments, explore metrics, customer addresses, customer businesses, subscription history, events, customer payment methods, and customer credit balances from your Paddle account into PostHog.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.

2. Click **+ New source** and then click **Link** next to Paddle.

3. Next, you need an API key from Paddle. In your Paddle dashboard, go to **Developer tools** > **Authentication** and click **New API key**. Give the key a name and grant it **Read** access to the following entities:
   - Customers
   - Discounts
   - Prices
   - Products
   - Subscriptions
   - Transactions
   - Adjustments
   - Notifications (only required for the `events` table)
   - Payment methods (only required for the `customer_payment_methods` table)
   - Addresses (only required for the `customer_addresses` table)
   - Businesses (only required for the `customer_businesses` table)
   - Metrics (only required for the `explore_metrics` table)

   A key without the Notifications, Payment methods, Addresses, Businesses, or Metrics permissions can still sync all other tables.

   Copy the generated API key (it starts with `pdl_live_...` for live keys or `pdl_sdbx_...` for sandbox keys).

4. Back in PostHog, paste the API key into the **API Key** field and click **Next**.

5. Select the tables you want to sync and modify the method and frequency as needed. Once done, click **Import**.

Once the syncs are complete, you can start using Paddle data in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync methods

The `transactions`, `explore_metrics`, `subscription_history`, and `events` tables support incremental syncing. The `transactions` table uses `billed_at` as its replication key, `explore_metrics` uses `timestamp`, and `subscription_history` and `events` use `occurred_at`. Paddle keeps events for 90 days, so the first sync of the `events` table imports only the events from the last 90 days. All other tables (customers, discounts, discount groups, prices, products, subscriptions, adjustments, customer addresses, customer businesses, customer payment methods, and customer credit balances) are synced via full table refresh.
