---
title: How to set up Stripe reports
date: 2026-12-18
seo:
  metaTitle: How to build Stripe revenue reports in PostHog
  metaDescription: Sync Stripe to PostHog and build reports for customer count, gross revenue, MRR, revenue churn, growth rate, and usage by your top customers.
author:
 - ian-vanagas
tags:
 - data warehouse
---

Creating and analyzing reports for your Stripe data helps you understand how you are making money and how you can improve. 

This tutorial shows you how to sync your Stripe data to PostHog and then create a report of insights like customer count, gross revenue, recurring revenue, revenue churn, and more.

## Linking Stripe data to PostHog

To start, you need both a Stripe and PostHog account. Once you have those, head to PostHog's [Data pipeline page](https://app.posthog.com/data-management/sources) and:
1. Under the sources tab, click **New source**
2. Choose the Stripe option by clicking **Link**
3. Choose an authentication type: connect with **OAuth**, or paste a [restricted API key](https://dashboard.stripe.com/apikeys/create) that can read the resources you want to query. Give the key **Write** access to **Webhooks** too, so PostHog can set up webhook syncing for you. Leave the account ID blank unless you use a Stripe Connect platform key. To test with a Stripe sandbox, use a restricted key: OAuth doesn't connect to sandboxes.
4. Press **Next**, keep all tables selected and click **Import**

> Use webhook syncing for your Stripe tables. Incremental syncs only add new records and miss updates to existing ones, like a canceled subscription, because the Stripe API can't query for updated data. See [setting up webhooks](/docs/data-pipelines/sources/stripe#setting-up-webhooks-for-real-time-syncing) for how to turn it on.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_link_9805834541.png"
  alt="PostHog new data warehouse source form for Stripe, with the restricted API key option"
  classes="rounded"
/>

Once done, PostHog will automatically pull and format your Stripe data for querying. You can adjust the sync frequency, see the last successful run, and more in [data pipeline sources tab](https://app.posthog.com/data-management/sources).

> **Note:** If you are missing a table, check your [data pipeline sources tab](https://app.posthog.com/data-management/sources) to make sure it synced correctly.

## Creating insights for your Stripe report

Now that your Stripe data is synced into PostHog, you can use it to create insights for your report. Each of these requires you to create a [new insight in the Product Analytics tab](https://app.posthog.com/insights/new).

PostHog names your Stripe tables `stripe.<table>`, like `stripe.customer` and `stripe.invoice`. If you added a prefix to your source, the names include it, like `stripe.prod.invoice`.

> **Want to get started fast?** Check out our [Stripe starter report template](/templates/stripe-report-dashboard), or [ask PostHog AI to help you create the reports](https://app.posthog.com/#panel=max) you need and write SQL for you.

### Customer count

To start, we create a trend of new customers over time. 

On the trends tab, click the data series, search for `stripe.customer`, and hover over it in the **Data warehouse tables** results. You might want to change the **Distinct ID field** from `id` to `email` as Stripe can give multiple `id` values to the same user email. Customers without an email then aren't counted. Click **Select**, then change the aggregation to **Unique users**.

This counts the customers created in each interval. To see the running total instead, change the chart type to **Line chart (cumulative)**.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_customers_3b1ba1a185.png"
  alt="PostHog trends insight counting unique customers from the stripe.customer table"
  classes="rounded"
/>

This can also be done for any of the other Stripe data like charges, subscriptions, and invoices. You can also add filters based on property values like `created_at`, `email`, `status`, and more.

### Gross revenue

Next, we can get our gross revenue by doing a similar process and selecting `stripe.charge`. For aggregation, we want **Property value sum** and then choose `amount`. We only want charges that went through, so click the filter button, select the `status` property, and make sure it equals `succeeded`. This leaves out failed and pending charges.

Refunded money isn't revenue, so copy that series and change its property to `amount_refunded`.

Finally, turn on **Formula mode** and enter `(A-B)/100`. This subtracts refunds and converts cents to dollars. Then, in the chart options, set the unit to **Currency ($)**. If you charge in more than one currency, add a breakdown by `currency` so you don't add different currencies together.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_revenue_b771539a80.png"
  alt="PostHog trends insight summing Stripe charge amounts minus refunds with the formula (A-B)/100"
  classes="rounded"
/>

### Monthly invoiced revenue

A quick way to see how much revenue comes in each month is to multiply the number of paying customers by their average invoice. This is close to monthly recurring revenue, but it's not the same: it counts annual and one-off invoices in full in the month they're created. For true MRR, use the SQL in the next section.

To do this, we'll rely on the `stripe.invoice` table. Make sure to set `customer_id` as the distinct ID field before you select it, and then change the aggregation type to unique users. We also want to filter out invoices with nothing paid, so add a filter where `amount_paid` is greater than 0.

Next, we can copy that series to create another but modify it to aggregate by property value average of `amount_paid`. 

Finally, we use formula mode to divide the amount by 100 and then multiply by the number of users with `(B/100)*A`. You can set the currency unit and likely want to change the graph to the last 180 days grouped by month.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_invoiced_0116dbbad6.png"
  alt="PostHog trends insight showing monthly invoiced revenue from the stripe.invoice table"
  classes="rounded"
/>

### Monthly recurring revenue

[Stripe calculates MRR](https://support.stripe.com/questions/calculating-monthly-recurring-revenue-(mrr)-in-billing) by "summing the monthly-normalized amounts of all active subscriptions at that time." 

To match this calculation in PostHog, we need to write an [SQL query](/docs/data-warehouse/sql) that gets the items of every active and past-due subscription, normalizes each item's price to a monthly amount, and then sums them up. Because a lot of this data is in `JSON`, we need to extract the values.

```sql
WITH subscription_items AS (
    SELECT
        id,
        arrayJoin(JSONExtractArrayRaw(items ?? '[]', 'data')) AS item
    FROM stripe.subscription
    WHERE status IN ('active', 'past_due')
),
item_amounts AS (
    SELECT
        id,
        JSONExtractString(JSONExtractRaw(item, 'price'), 'currency') AS currency,
        JSONExtractString(JSONExtractRaw(item, 'price', 'recurring'), 'interval') AS billing_interval,
        greatest(JSONExtractInt(JSONExtractRaw(item, 'price', 'recurring'), 'interval_count'), 1) AS interval_count,
        JSONExtractFloat(JSONExtractRaw(item, 'price'), 'unit_amount')
            * if(JSONHas(item, 'quantity'), JSONExtractInt(item, 'quantity'), 1) AS amount
    FROM subscription_items
    WHERE JSONExtractString(JSONExtractRaw(item, 'price', 'recurring'), 'usage_type') = 'licensed'
)
SELECT
    currency,
    sum(
        multiIf(
            billing_interval = 'day', amount * 365 / 12,
            billing_interval = 'week', amount * 52 / 12,
            billing_interval = 'month', amount,
            billing_interval = 'year', amount / 12,
            0
        ) / interval_count
    ) / 100 AS current_mrr,
    count(DISTINCT id) AS subscription_count
FROM item_amounts
GROUP BY currency
ORDER BY current_mrr DESC
```

This multiplies each price by its quantity, so a 10-seat plan counts 10 times, and converts daily, weekly, quarterly, and yearly prices to a monthly amount. It leaves out trials, as Stripe does, and metered prices, which don't have a fixed amount. It also doesn't subtract discounts, so it can be higher than the MRR Stripe shows. Each currency gets its own row, and dividing by 100 converts cents to dollars (skip it for zero-decimal currencies like JPY).

> **Why can't we get a rolling MRR?** The `stripe.subscription` table only holds the current state of each subscription. When a subscription was created in July and canceled in November, the table shows it as canceled, not that it was active for all those months. A rolling MRR calculation needs the state of each subscription for every month in history. [Revenue Analytics](/docs/revenue-analytics/revenue-metrics) calculates MRR over time from your Stripe data, so use it when you need this.

### Revenue churn

For many companies, the amount of money they lose is just as important as the amount they retain. To measure this, we can track revenue churn. 

To do this, we write SQL to query both the `stripe.invoice` and `stripe.subscription` tables for customers who paid an invoice but no longer have an active subscription. This requires joining the tables together on the `customer_id` value, and looks like this for the last 30 days:

```sql
with 
    recent_invoices as (
        select customer_id, amount_paid, created_at 
        from stripe.invoice 
        where created_at >= now() - INTERVAL 30 day
        and status = 'paid'
    ),
    subscribed_customers as (
        select DISTINCT customer_id
        from stripe.subscription
        where status in ('active', 'trialing', 'past_due')
    )
select sum(recent_invoices.amount_paid)/100
from recent_invoices
LEFT JOIN subscribed_customers on subscribed_customers.customer_id = recent_invoices.customer_id
where subscribed_customers.customer_id IS NULL
```

### Revenue growth rate

To get revenue growth rate, query `stripe.invoice` to get the monthly amount paid sum, but then we use window functions to calculate growth. These smooth out the month-over-month changes to give us a 3-month average to use in our growth rate calculation.

```sql
WITH monthly_mrr AS (
    SELECT
        toStartOfMonth(created_at) AS month,
        sum(amount_paid) / 100 AS mrr
    FROM stripe.invoice
    WHERE status = 'paid'
    GROUP BY month
    ORDER BY month
),

mrr_with_growth AS (
    SELECT
        month,
        mrr,
        avg(mrr) OVER (
            ORDER BY month
            ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
        ) AS mrr_avg,
        avg(mrr) OVER (
            ORDER BY month
            ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING
        ) AS previous_mrr_avg
    FROM monthly_mrr
)

SELECT
    month,
    mrr_avg AS mrr,
    previous_mrr_avg AS previous_mrr,
    (mrr_avg - previous_mrr_avg) * 100.0 / previous_mrr_avg AS mrr_growth_rate
FROM mrr_with_growth
WHERE previous_mrr_avg > 0
ORDER BY month
```

The nice part about this is that we can still visualize the query data as a graph by choosing the line chart option below the query and then choosing month as the X-axis and MRR growth as the Y-axis.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/graph_light_24ca8acf72.png"
  alt="Revenue growth rate graph"
  classes="rounded"
/>

### Usage by top customers

The great part of syncing your Stripe data in PostHog is using it alongside your product data. An example of doing this is querying the usage of top customers. 

To do this, we get the top customers from `stripe.invoice` and join their emails with their PostHog `distinct_id` to get a count of their events. 

```sql
with
    top_customers as (
        select customer_email, sum(amount_paid) / 100 as total_paid 
        from stripe.invoice
        where created_at >= now() - INTERVAL 30 day
        group by customer_email
    ),
    big_events as (
        select count(*) as event_count, distinct_id
        from events
        where timestamp >= now() - INTERVAL 30 day
        group by distinct_id
    )
select customer_email, total_paid, event_count
from top_customers
left join big_events on big_events.distinct_id = top_customers.customer_email
order by total_paid desc
```

This joins on email, so it only matches customers you [identify](/docs/product-analytics/identify) with their email as the distinct ID. You can further break this down by filtering for specific events like `home_api_called`.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_top_0b2cc74a2a.png"
  alt="PostHog SQL editor showing top customers by amount paid with their event counts"
  classes="rounded"
/>

## Further reading

- [The basics of SQL for analytics](/product-engineers/sql-for-analytics)
- [Using SQL for advanced breakdowns](/tutorials/hogql-breakdowns)
- [Adventures in null handling: Null money, null problems](/blog/null-handling-hogql)

<NewsletterForm />