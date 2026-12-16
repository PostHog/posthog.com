---
title: How to sync and query Supabase data in PostHog
date: 2026-12-10
seo:
  metaTitle: How to query Supabase data with SQL in PostHog
  metaDescription: Link your Supabase database to PostHog's data warehouse, then query users, tables, and pg_stat_statements with SQL alongside your product analytics events.
author:
  - ian-vanagas
tags:
  - data warehouse
---
Combining your database and analytics data is a powerful way to understand your users. [Supabase](https://supabase.com/) is a popular choice for handling that app data, as it provides a database, auth, storage, and more all-in-one.

Thanks to modern advances in <RainbowText>enterprise synergy</RainbowText>™, we can link and query your Supabase data in PostHog using our data warehouse. This tutorial shows you how to do that and provides some example insights you can create with the data afterward.

## Linking Supabase data to PostHog

> **Note:** PostHog connects to your database over IPv4. Supabase's [direct connection](https://supabase.com/docs/guides/database/connecting-to-postgres#direct-connection) is IPv6-only unless you buy its IPv4 add-on, so use the [Session pooler](https://supabase.com/docs/guides/database/connecting-to-postgres#pooler-session-mode) connection instead. It is IPv4 compatible and included in every Supabase project for free.
> <ProductScreenshot imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/supabase_connection_methods_c6fe1c0f48.png" imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/supabase_connection_methods_c6fe1c0f48.png" alt="Connection methods in Supabase's Connect dialog" classes="rounded" />

To start, you need both a Supabase and PostHog account. Once you have those, head to PostHog's [data pipeline sources tab](https://app.posthog.com/data-management/sources) and:

1. Click **New source**
2. Click **Supabase**.
3. Go to your Supabase project dashboard and click **Connect** in the top nav bar.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/supabase_navbar_connect_43604ec74e.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/supabase_navbar_connect_43604ec74e.png"
  alt="Connect button in the Supabase dashboard nav bar"
  classes="rounded"
/>

4. Open the **Direct** tab, select **Session pooler**, and copy the connection string shown. Its user looks like `postgres.<project-ref>` and its host like `aws-0-<region>.pooler.supabase.com` or `aws-1-<region>.pooler.supabase.com`.
5. Paste the value into the PostHog **Connection string (optional)** field.
    1. Supabase **will not** include your password in the connection string. You will need to replace their password placeholder manually.
    2. If you've forgotten your Supabase database password, you can [reset it](https://supabase.com/docs/guides/troubleshooting/how-do-i-reset-my-supabase-database-password-oTs5sB).
6. Leave the **Schema** field blank. This lets you pick tables from every schema, including `public`, `auth`, and `extensions`, which the queries below use.
7. Click **Next**.
8. Select the tables you want to include, how you want to sync them, and click **Import** to start syncing.

Once it completes, you can then query the data in PostHog. Each table is named `supabase.<schema>__<table>`, so the `newsletters` table in the `public` schema becomes `supabase.public__newsletters`, and `auth.users` becomes `supabase.auth__users`. If you set a table prefix or filled in the **Schema** field, the names differ, so check them in the left column of the [SQL editor](https://app.posthog.com/sql).

> **Note:** If you connect with a dedicated read-only role instead of the `postgres` user, that role can't read the `auth` schema because Supabase doesn't let you grant access to it. 
>
> To sync user data with such a role, create a view of `auth.users` in a schema that isn't exposed through Supabase's API, then grant the role `USAGE` on that schema and `SELECT` on the view. The view syncs under its own name, like `supabase.analytics__users`, so use that name in the queries below. The role also needs `BYPASSRLS` or a matching policy to read tables with [row-level security](/docs/data-pipelines/sources/supabase) turned on.

## Querying Supabase data in PostHog

You can query your Supabase data using SQL insights. This enables you to combine it with your PostHog usage data.

### Visualizing the count of objects over time

You can use trends to visualize your data. For example, to visualize a count of objects over time:

1. Create a [new insight](https://app.posthog.com/insights/new).
2. As a series, search for `supabase` and select your table. For us, that is `supabase.public__newsletters`.
3. Ensure your ID, distinct ID, and timestamp fields are correct and press **Select.**

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/supabase_query_series_select_a67e97da8d.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/supabase_query_series_select_a67e97da8d.png"
  alt="Setting up a data warehouse query in PostHog"
  classes="rounded"
/>

This creates a trend of the count of the objects in your table over time. You can then modify it using filters, visualization options, and breakdowns. For example, to break down by `user_id`, click **Add breakdown**, select the **Data warehouse properties** tab, and then choose `user_id`. To visualize this nicely, you can change the line chart to a total value bar chart.

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/supabase_query_breakdown_bar_ef29d51f5f.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/supabase_query_breakdown_bar_ef29d51f5f.png"
  alt="Visualizing Supabase data in PostHog"
  classes="rounded"
/>

### Combined user overview

Linking your Supabase `users` table (under the `auth` schema) enables you to get an overview of user data across both sources.

To create this overview, create a new SQL insight that:

- Gets `email`, `last_sign_in_at`, `created_at` from Supabase's `users` table
- Counts events from PostHog's `events` table
- Joins the tables using `email` and `distinct_id`

Altogether, this looks like this:

```sql
with sb_users as (
    select email, last_sign_in_at, created_at from supabase.auth__users
),
big_events as (
    select count(*) as event_count, distinct_id
    from events
    group by distinct_id
)
select email, last_sign_in_at, created_at, event_count
from sb_users
left join big_events on big_events.distinct_id = sb_users.email
```

This join only works if you [identify](/docs/product-analytics/identify) users in PostHog with their email. If you identify them with their Supabase user ID, add `id` to the `sb_users` select and join on `sb_users.id` instead.

We could also add PostHog person properties or other Supabase tables to this query by joining more tables.

> **Tip:** You can also set up a join between [PostHog's `persons` table](/docs/data-pipelines/sources/posthog#persons) and your Supabase `users` table. Go to the [SQL editor](https://app.posthog.com/sql), find the `persons` table in the left column, click the three dots next to it, and click **Add join**. This enables you to use Supabase `users` data wherever you can use persons.
> <ProductScreenshot imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/Clean_Shot_2024_08_01_at_14_42_17_2x_21724552d8.png" imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/Clean_Shot_2024_08_01_at_14_42_45_2x_1d6608820e.png" alt="Setting up a join between PostHog's persons table and Supabase users table" classes="rounded" />

### Usage by paid users

Similar to the last query, we can get a list of paid users from Supabase by filtering for users with a `paid` column (or equivalent) set to true. Supabase's `auth.users` table doesn't have one, so this example joins a `profiles` table from the `public` schema with an `id` matching the user's ID and a `paid` column. We can then use this list to analyze their PostHog usage.

```sql
with sb_users as (
    select u.email, u.last_sign_in_at, u.created_at
    from supabase.auth__users as u
    join supabase.public__profiles as p on p.id = u.id
    where p.paid = true
),
big_events as (
    select count(*) as event_count, distinct_id
    from events
    group by distinct_id
)
select email, last_sign_in_at, created_at, event_count
from sb_users
left join big_events on big_events.distinct_id = sb_users.email
```

### Querying observability stats

Supabase also captures observability data we can query if you link the `pg_stat_statements` table from the `extensions` schema. Supabase enables this extension by default.

An example of a query you could get from this is p95 total execution time along with the median rows read:

```sql
SELECT 
    quantile(0.95)(total_exec_time) AS p95_exec_time,
    median(rows) AS median_rows_read
FROM supabase.extensions__pg_stat_statements
```

Another example is the most time-consuming queries:

```sql
SELECT 
    query,
    total_exec_time,
    calls,
    rows
FROM supabase.extensions__pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10
```

One more for good luck, this gets queries with high variability:

```sql
SELECT 
    query,
    stddev_exec_time,
    mean_exec_time,
    calls
FROM supabase.extensions__pg_stat_statements
WHERE calls > 10  -- Filter out queries with few calls
ORDER BY stddev_exec_time / mean_exec_time DESC
LIMIT 20
```

## Further reading

- [How to set up Stripe reports](/tutorials/stripe-reports)
- [The basics of SQL for analytics](/product-engineers/sql-for-analytics)
- [How to set up Google Ads reports](/tutorials/google-ads-reports)

<NewsletterForm />


