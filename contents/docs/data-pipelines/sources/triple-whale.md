---
title: Linking Triple Whale as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: TripleWhale
---

The Triple Whale connector syncs your e-commerce analytics data into PostHog. It imports orders, refunds, subscriptions, customers, products, ad performance, email and SMS performance, web analytics, orders with customer journeys, and daily summary metrics.

The Triple Whale connector is in beta.

## Creating a Triple Whale API key

1. Log in to [Triple Whale](https://app.triplewhale.com).
2. Go to **Data** > **APIs**.
3. Create an API key. Give the key read access to the scopes for the tables that you want to sync:
   - **Pixel Attribution** for the `orders_with_journeys` table.
   - **Summary Page** for the `summary_page` table.
   - **Customer PII** for customer names, emails, and addresses. Without this scope, Triple Whale replaces these values with `blocked`.
4. Copy the key.

The owner of the API key must have access to the shop that you sync. If the owner leaves your Triple Whale account, the key stops working.

For more details, see [Triple Whale's API documentation](https://triplewhale.readme.io/reference/get-customer-journey-attribution-data).

## Linking Triple Whale

1. Go to the [Data pipeline sources page](https://app.posthog.com/data-management/sources) in PostHog.
2. Click **+ New source** and then click **Link** next to Triple Whale.
3. Enter these values:
   - **API key**: The API key from the previous section.
   - **Shop domain**: The shop domain from **Settings** > **Store** in Triple Whale, for example `example.myshopify.com`. Do not include `https://` or a path.
   - **Import start date**: The first date to import, in `YYYY-MM-DD` format. The date must not be in the future.
4. Click **Next**, choose the tables you want to sync, and then click **Import**.

Once the sync completes, you can query your Triple Whale data directly in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync behavior

All Triple Whale tables use full refresh. No table supports incremental or append-only syncs. Triple Whale can change historical attribution and metrics, and full refresh captures these changes.

Each sync reads the data again from the import start date to the current date. A long date range makes more requests, so a sync takes more time.

- `orders_with_journeys`, `orders`, `ads`, `refunds`, `email_sms`, and `web_analytics` are read in windows of one calendar month.
- `summary_page` is read one day at a time, with one row for each metric and day.
- `customers`, `products`, and `subscriptions` have no event date. Each sync reads all rows of these tables and ignores the import start date.

Some tables have no single ID column, so PostHog uses a composite primary key:

| Table           | Primary key                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `summary_page`  | `date`, `metricName`                                                                                                |
| `orders`        | `platform`, `order_id`                                                                                              |
| `refunds`       | `platform`, `order_id`, `event_date`, `event_hour`                                                                  |
| `ads`           | `event_date`, `channel`, `account_id`, `campaign_id`, `adset_id`, `ad_id`, `breakdown_dimension`, `breakdown_value` |
| `email_sms`     | `event_date`, `channel`, `report_type`, `campaign_id`, `flow_id`, `flow_action_id`, `message_id`                    |
| `web_analytics` | `event_date`, `landing_page`, `device`, `browser`, `country`, `city`                                                |
| `customers`     | `platform`, `customer_id`                                                                                           |
| `products`      | `platform`, `product_id`                                                                                            |
| `subscriptions` | `subscription_id`, `product_id`, `variant_id`                                                                       |

The `ads`, `email_sms`, and `web_analytics` tables add up the Triple Whale rows to one row for each primary key.

## Troubleshooting

- **Triple Whale rejected the API key**: The key is revoked or expired, or its owner left your Triple Whale account. Create a new key and update the source.
- **Grant the API key access to this shop**: The key owner has no access to the shop, or the key does not have the scope for the table. Give the owner access to the shop. Give the key **Pixel Attribution** read access for `orders_with_journeys` and **Summary Page** read access for `summary_page`.
- **Customer names, emails, and addresses show `blocked`**: Give the API key **Customer PII** read access.
