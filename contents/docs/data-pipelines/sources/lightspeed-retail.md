---
title: Linking Lightspeed Retail as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: LightspeedRetail
---

Sync your Lightspeed Retail (X-Series) point-of-sale data – sales, customers, products, inventory, and more – into the PostHog data warehouse.

## Prerequisites

- A Lightspeed Retail (X-Series) account on the **Plus plan** or above.
- Admin access to create a personal token in Lightspeed under **Setup** > **Personal Tokens**.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Lightspeed Retail.
3. Enter your Lightspeed Retail credentials:
   - **Domain prefix** – the subdomain of your store URL. For example, if your store is at `mystore.retail.lightspeed.app`, enter `mystore`. You can also paste the full URL and PostHog normalizes it automatically.
   - **Personal token** – create one in Lightspeed under **Setup** > **Personal Tokens**. This requires admin access and a Plus plan or above.
4. Click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Lightspeed Retail data in PostHog.

## Sync modes

<SyncModes />

Most Lightspeed Retail tables support incremental and append-only sync on the `version` field. Each record in the Lightspeed X-Series API has an integer `version` that increases when the record changes. PostHog uses this value as a cursor, so each sync gets only the records that changed after the last sync.

Some tables do not have an incremental field and use full refresh. Each sync replaces the contents of these tables.

| Table                       | Sync modes                           |
| --------------------------- | ------------------------------------ |
| `sales`                     | Incremental, append, or full refresh |
| `customers`                 | Incremental, append, or full refresh |
| `products`                  | Incremental, append, or full refresh |
| `inventory`                 | Incremental, append, or full refresh |
| `outlets`                   | Incremental, append, or full refresh |
| `registers`                 | Incremental, append, or full refresh |
| `users`                     | Incremental, append, or full refresh |
| `taxes`                     | Incremental, append, or full refresh |
| `consignments`              | Incremental, append, or full refresh |
| `consignment_products`      | Full refresh                         |
| `suppliers`                 | Incremental, append, or full refresh |
| `payment_types`             | Incremental, append, or full refresh |
| `product_categories`        | Full refresh                         |
| `stock_adjustments`         | Incremental, append, or full refresh |
| `promotions`                | Full refresh                         |
| `promo_codes`               | Full refresh                         |
| `gift_cards`                | Full refresh                         |
| `gift_card_transactions`    | Full refresh                         |
| `brands`                    | Incremental, append, or full refresh |
| `customer_groups`           | Incremental, append, or full refresh |
| `shifts`                    | Incremental, append, or full refresh |
| `store_credits`             | Full refresh                         |
| `store_credit_transactions` | Full refresh                         |
| `tags`                      | Incremental, append, or full refresh |
| `price_book_products`       | Incremental, append, or full refresh |
| `purchase_orders`           | Incremental, append, or full refresh |
| `purchase_order_line_items` | Full refresh                         |
| `purchase_order_deliveries` | Full refresh                         |

The purchase order tables (`purchase_orders`, `purchase_order_line_items`, and `purchase_order_deliveries`) are available on Lightspeed API versions 2026-07 and 2026-10. New sources use 2026-10. A source pinned to API version 2.0 or 2026-01 does not show these tables.

From API version 2026-10, each product belongs to a product family, and the `products` table has `family_id`, `variant_name`, and `prices` columns. The `active` column is an object with separate `in_store` and `ecwid` flags.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
