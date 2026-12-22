---
title: How to set up Stripe reports
date: 2026-12-18
seo:
  metaTitle: How to build Stripe revenue reports in PostHog
  metaDescription: Sync Stripe to PostHog and build reports for revenue, MRR, churn, failed payments, trial conversion, and usage by your top customers.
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
3. Choose an authentication type. 
    - Connect with **OAuth**, or paste a [restricted API key](https://dashboard.stripe.com/apikeys/create) that can read the resources you want to query. 
    - Give the key **Write** access to **Webhooks** too, so PostHog can set up webhook syncing for you. 
    - Leave the account ID blank unless you use a Stripe Connect platform key. 
    - To test with a Stripe sandbox, use a restricted key as OAuth doesn't connect to sandboxes.
4. Press **Next**, keep all tables selected and click **Import**

> **Tip:** Use webhook syncing for your Stripe tables. Incremental syncs only add new records and miss updates to existing ones, like a canceled subscription, because the Stripe API can't query for updated data. See [setting up webhooks](/docs/data-pipelines/sources/stripe#setting-up-webhooks-for-real-time-syncing) for how to turn it on.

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

A quick way to see how much revenue comes in each month is to add up your paid invoices. This is close to monthly recurring revenue, but it's not the same: it counts annual and one-off invoices in full in the month they're created. For true MRR, use the SQL in the next section.

To do this, we'll rely on the `stripe.invoice` table. Make sure to set `customer_id` as the distinct ID field before you select it, and then change the aggregation type to **Property value sum** of `amount_paid`. We also only want invoices that are paid, so add a filter where `status` equals `paid`.

Finally, turn on **Formula mode** and enter `A/100` to convert cents to dollars. You can set the currency unit and likely want to change the graph to the last 180 days grouped by month. As with gross revenue, add a breakdown by `currency` if you charge in more than one.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_invoiced_cdb4e72101.png"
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

This multiplies each price by its quantity, so a 10-seat plan counts 10 times, and converts daily, weekly, quarterly, and yearly prices to a monthly amount. It leaves out trials and metered prices, which don't have a fixed amount. It also doesn't subtract discounts, so it can be higher than what Stripe shows. Each currency gets its own row and dividing by 100 converts cents to dollars (skip this for zero-decimal currencies like JPY).

If you pause payment collection on some subscriptions, like test accounts, add `AND pause_collection IS NULL` after the `status` filter to leave them out.

> **Why can't we get a rolling MRR?** The `stripe.subscription` table only holds the current state of each subscription. It shows when a subscription started (`start_date`) and ended (`ended_at`), but not how its price or quantity changed in between. If a customer upgraded in September, the table only shows the new plan. To estimate MRR over time, count each subscription as active from `start_date` to `ended_at` at its current price. To see what customers actually paid each month, use the [monthly invoiced revenue](#monthly-invoiced-revenue) insight above.

### Revenue churn

For many companies, the amount of money they lose is just as important as the amount they retain. To measure this, we can track revenue churn.

To do this, we query `stripe.subscription` for subscriptions that ended in the last 30 days and add up the monthly recurring revenue they were bringing in. It uses the same price math as the MRR query above, and it leaves out subscriptions canceled during their trial, because those customers never paid:

```sql
WITH
    churned_items AS (
        SELECT
            id,
            arrayJoin(JSONExtractArrayRaw(items ?? '[]', 'data')) AS item
        FROM stripe.subscription
        WHERE status = 'canceled'
            AND ended_at >= now() - INTERVAL 30 DAY
            AND (trial_end IS NULL OR ended_at > trial_end)
    ),
    item_amounts AS (
        SELECT
            id,
            JSONExtractString(JSONExtractRaw(item, 'price'), 'currency') AS currency,
            JSONExtractString(JSONExtractRaw(item, 'price', 'recurring'), 'interval') AS billing_interval,
            greatest(JSONExtractInt(JSONExtractRaw(item, 'price', 'recurring'), 'interval_count'), 1) AS interval_count,
            JSONExtractFloat(JSONExtractRaw(item, 'price'), 'unit_amount')
                * if(JSONHas(item, 'quantity'), JSONExtractInt(item, 'quantity'), 1) AS amount
        FROM churned_items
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
    ) / 100 AS churned_mrr,
    count(DISTINCT id) AS churned_subscriptions
FROM item_amounts
GROUP BY currency
ORDER BY churned_mrr DESC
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

This adds all currencies together. If you charge in more than one, add `AND currency = 'usd'` (or your main currency) to the first `WHERE`.

The nice part about this is that we can still visualize the query data as a graph by choosing the line chart option below the query and then choosing month as the X-axis and MRR growth as the Y-axis.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/graph_light_24ca8acf72.png"
  alt="Revenue growth rate graph"
  classes="rounded"
/>

### Failed payments

Failed payments are revenue you've earned but haven't collected. Gross revenue leaves them out, so track them separately. This query counts failed charges each week:

```sql
SELECT
    toStartOfWeek(created_at) AS week,
    currency,
    count() AS failed_charges,
    count(DISTINCT customer_id) AS customers,
    sum(amount) / 100 AS failed_amount
FROM stripe.charge
WHERE status = 'failed'
GROUP BY week, currency
ORDER BY week DESC
```

Stripe retries a failed invoice payment several times, and each retry is a new charge. This means one unpaid invoice can show up as several failed charges and inflate `failed_amount`. The `customers` column counts each customer once.

To see who to follow up with, list the customers with failed charges in the last 30 days, along with the reason for their latest failure:

```sql
SELECT
    charge.customer_id AS customer_id,
    any(customer.email) AS email,
    count() AS failed_charges,
    sum(charge.amount) / 100 AS failed_amount,
    argMax(JSONExtractString(charge.outcome, 'reason'), charge.created_at) AS latest_reason,
    max(charge.created_at) AS latest_failure
FROM stripe.charge AS charge
LEFT JOIN stripe.customer AS customer ON customer.id = charge.customer_id
WHERE charge.status = 'failed'
    AND charge.created_at >= now() - INTERVAL 30 DAY
GROUP BY customer_id
ORDER BY failed_amount DESC
```

The `latest_reason` comes from Stripe's charge outcome, for example `insufficient_funds` or `generic_decline`.

### Trial conversion rate

If you offer free trials, the share that convert to paid subscriptions is one of your most important numbers. This query groups subscriptions by the month their trial started and checks `stripe.invoice` to see which ones converted:

```sql
WITH paid_subscriptions AS (
    SELECT DISTINCT subscription_id
    FROM stripe.invoice
    WHERE status = 'paid'
        AND amount_paid > 0
)
SELECT
    toStartOfMonth(subscription.trial_start) AS trial_month,
    count() AS ended_trials,
    countIf(paid_subscriptions.subscription_id IS NOT NULL) AS converted,
    round(converted / ended_trials * 100, 1) AS conversion_rate
FROM stripe.subscription AS subscription
LEFT JOIN paid_subscriptions ON paid_subscriptions.subscription_id = subscription.id
WHERE subscription.trial_start IS NOT NULL
    AND subscription.status != 'trialing'
GROUP BY trial_month
ORDER BY trial_month DESC
```

It only counts trials that are over, because subscriptions still in their trial haven't converted or churned yet. A subscription counts as converted only if it has a paid invoice for more than $0. Trial invoices are $0, so this means the customer paid after their trial. A subscription that became active but hasn't paid its first invoice doesn't count.

### Usage by top customers

The great part of syncing your Stripe data in PostHog is using it alongside your product data. An example of doing this is querying the usage of top customers.

To do this, you need to know which PostHog person each Stripe customer is. The most reliable way is to add a `posthog_person_distinct_id` field to the customer's metadata when you create them in Stripe, as our [connect to customers](/docs/revenue-analytics/connect-to-customers) docs describe. With that set, this query gets the top customers from `stripe.invoice`, matches them to their PostHog person, and counts their events:

```sql
WITH
    top_customers AS (
        SELECT customer_id, sum(amount_paid) / 100 AS total_paid
        FROM stripe.invoice
        WHERE created_at >= now() - INTERVAL 30 DAY
        GROUP BY customer_id
    ),
    customer_persons AS (
        SELECT
            customer.id AS customer_id,
            customer.email AS email,
            pdi.person_id AS person_id
        FROM stripe.customer AS customer
        LEFT JOIN person_distinct_ids AS pdi
            ON pdi.distinct_id = JSONExtractString(customer.metadata, 'posthog_person_distinct_id')
    ),
    person_events AS (
        SELECT person_id, count() AS event_count
        FROM events
        WHERE timestamp >= now() - INTERVAL 30 DAY
        GROUP BY person_id
    )
SELECT
    customer_persons.email AS email,
    top_customers.total_paid AS total_paid,
    person_events.event_count AS event_count
FROM top_customers
LEFT JOIN customer_persons ON customer_persons.customer_id = top_customers.customer_id
LEFT JOIN person_events ON person_events.person_id = customer_persons.person_id
ORDER BY total_paid DESC
```

Because it matches on person rather than distinct ID, it counts all of a person's events, including the ones from before they logged in. Customers without the metadata field on their customer object still show up, but with no event count. You can further break this down by filtering for specific events like `home_api_called`.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/stripe_reports_top_389150d9b5.png"
  alt="PostHog SQL editor showing top customers by amount paid with their event counts"
  classes="rounded"
/>

## Using Stripe data in the rest of PostHog

Reports aren't the only place your Stripe data helps. Once it's synced, you can also:

- **Add Stripe data to persons and groups.** [Warehouse properties](/docs/data-warehouse/warehouse-properties) copy columns like plan, MRR, or renewal date onto person and group properties. You can then filter any insight by plan, build cohorts of paying customers, and target Feature Flags at them.
- **Measure experiments with revenue.** [Experiments](/docs/experiments/data-warehouse) can use a Data Warehouse table as a metric, so you can see how a feature flag changes what customers pay, not just the events they send.
- **Define MRR once.** [Semantic layer metrics](/docs/semantic-layer/metrics) save a calculation like the MRR query above as a named metric, so your team and AI agents all use the same definition.

## Further reading

- [The basics of SQL for analytics](/product-engineers/sql-for-analytics)
- [Using SQL for advanced breakdowns](/tutorials/hogql-breakdowns)
- [Adventures in null handling: Null money, null problems](/blog/null-handling-hogql)

<NewsletterForm />