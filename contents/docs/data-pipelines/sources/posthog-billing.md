---
title: Linking PostHog billing as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PosthogBilling
---

The PostHog billing source is in beta. It pulls your PostHog organization's daily usage and spend per usage type and project, your project list, invoices, and the forecast for the current billing period into the PostHog data warehouse. Use it to put your PostHog bill next to your other costs, for example in cost or margin dashboards.

## Adding a data source

1. Create a [personal API key](https://app.posthog.com/settings/user-api-keys) with only the `billing:read` scope and access to the organization you want to import.
2. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
3. Click **+ New source** and then click **Link** next to PostHog billing.
4. Fill in the form:
   - **Region** – **US Cloud** (us.posthog.com, the default) or **EU Cloud** (eu.posthog.com).
   - **Personal API key** – the key you created in step 1.
   - **Organization ID** – the UUID of your organization, found under [**Settings** > **Organization** > **General**](https://app.posthog.com/settings/organization-details). To import another organization, create a new source.
   - **Include all projects in the organization?** – defaults to **No**. With **No**, the usage, spend, and projects tables cover only the project you create the source in. With **Yes**, they cover every project in the organization.
   - **Sync invoices and forecast?** – defaults to **No**. Turn this on to sync the `invoices` and `forecast` tables, which require full billing access.
5. Click **Next**, select the tables you want to sync, set the sync frequency, then click **Import**.

> **Note:** The personal API key must have exactly one scope: `billing:read`. Keys with any other or extra scope, including `*` or any write scope, are rejected with: "This key can do more than read billing. Create a personal API key with only the `billing:read` scope and use that one."

Once the syncs are complete, you can start using your PostHog billing data in PostHog.

## Available tables

| Table         | Description                                                                                                                                                     | Sync method                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `spend_daily` | Daily spend in USD per usage type and project (`date`, `usage_type`, `project_id`, `product`, `amount_usd`)                                                     | Incremental on `date`, 7-day lookback |
| `usage_daily` | Daily usage per usage type and project (`date`, `usage_type`, `project_id`, `product`, `usage`). Units differ by usage type, so only add values within one type | Incremental on `date`, 7-day lookback |
| `projects`    | Project ID to name (`id`, `name`, `deleted`) – join `project_id` to this                                                                                        | Full refresh                          |
| `invoices`    | Invoices with status, amounts, and periods. Off by default                                                                                                      | Full refresh                          |
| `forecast`    | Projected usage and spend per product and add-on for the current billing period, with organization totals. Off by default                                       | Full refresh                          |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync. See [incremental syncs](/docs/data-pipelines/sources#incremental) for more details.

`usage_type` values (e.g. `event_count_in_period`) don't match the `key` column in `forecast`, so don't join on them.

### Sync behavior

- History starts on 2020-01-01.
- `spend_daily` and `usage_daily` support incremental (merge) sync only, with a default 7-day lookback because billing corrects recent days.
- The first sync leaves out days with zero usage or spend. Later syncs write zeros for the days they read again, so a day corrected to zero is overwritten.

## Permissions and data visibility

The user who owns the personal API key needs the right billing access:

| Tables                                   | Required access                                                                           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `spend_daily`, `usage_daily`, `projects` | Can see billing usage and spend                                                           |
| `invoices`, `forecast`                   | Full billing access – organization owners, and admins unless billing is limited to owners |

<CalloutBox type="caution" title="Synced billing data is visible to everyone who can query the data warehouse">

With **Include all projects in the organization?** turned on, everyone who can query this project's data warehouse sees every project's usage and spend, including projects they can't open. With **Sync invoices and forecast?** turned on, they also see the organization's invoices and forecast.

</CalloutBox>

When you edit the source:

- Changing the region, organization ID, or either switch requires entering the personal API key again.
- Turning a switch off doesn't remove rows that are already synced.
- You can't turn off **Sync invoices and forecast?** while the `invoices` or `forecast` tables are enabled. Turn those tables off (and delete them if you want) first.
- Enabling `invoices` or `forecast` while **Sync invoices and forecast?** is off is refused.

## Troubleshooting

| Error                                                  | What to do                                                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 401 – "PostHog didn't accept your personal API key..." | Create a new personal API key and reconnect the source.                                                                             |
| 403                                                    | Give the key the `billing:read` scope and access to the organization, and check your user's billing access – or turn the table off. |
| 404                                                    | Check the organization ID and region.                                                                                               |
| Invalid organization ID                                | The organization ID must be a UUID.                                                                                                 |

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
