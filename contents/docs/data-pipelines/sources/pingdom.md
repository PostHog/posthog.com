---
title: Linking Pingdom as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Pingdom
---

The Pingdom connector syncs your uptime monitoring data into PostHog, including uptime and transaction checks, probes, maintenance windows, alerts, raw check results, outages, performance summaries, and root cause analyses.

## Creating a Pingdom API token

Pingdom uses Bearer token authentication. A read-only token is sufficient for syncing data into PostHog.

1. Log in to [My Pingdom](https://my.pingdom.com/app/api-tokens).
2. Go to **Settings** > **Pingdom API**.
3. Click **Add API token**, give it a name, and select read access.
4. Copy the token.

For more details, see [Pingdom's API documentation](https://docs.pingdom.com/api/).

## Linking Pingdom

1. Go to the [Data pipeline sources page](https://app.posthog.com/data-management/sources) in PostHog.
2. Click **+ New source** and then click **Link** next to Pingdom.
3. Paste your Pingdom **API token**.
4. Click **Next**, choose the tables you want to sync, and then click **Import**.

Once the sync completes, you can query your Pingdom data directly in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync modes

Pingdom tables use different sync strategies depending on whether the Pingdom API supports filtering by time.

### Full refresh only

These tables are re-downloaded on every sync:

- `checks`, `probes`, `maintenance`, and `transaction_checks` are small dimension tables. The Pingdom API doesn't expose an "updated since" filter for them.
- `outages` and `transaction_check_states` hold the periods during which a check stayed in one status. The first period is cut at the start of the requested time range, and the last period is still open. Because of this, these tables can't sync incrementally. Each sync reads the last 365 days.

### Incremental

These tables support incremental syncing. PostHog sends the last synced value as the `from` filter, so each sync fetches only new rows:

| Table                           | Incremental field |
| ------------------------------- | ----------------- |
| `alerts`                        | `time`            |
| `results`                       | `time`            |
| `performance`                   | `starttime`       |
| `analysis`                      | `timefirsttest`   |
| `transaction_check_performance` | `from`            |

The uptime check endpoints take the `from` filter as a UNIX timestamp. The transaction check reports (`transaction_check_states` and `transaction_check_performance`) take it as an RFC 3339 time.

`results`, `performance`, and `transaction_check_performance` read the last 7 days on a full refresh or on the first incremental sync. Pingdom limits how much data one request can return, so PostHog splits longer time ranges into windows of 7 days.

The per-check tables (`results`, `outages`, `performance`, `analysis`, `transaction_check_states`, and `transaction_check_performance`) are fetched once for each check. If you delete a check during a sync, PostHog skips it.

All endpoints use the Pingdom API 3.1 (`api.pingdom.com/api/3.1`).

The `alerts` table uses a composite primary key (`checkid`, `time`, `userid`, and `via`) because individual alert rows don't have a unique identifier. Duplicate rows with the same key combination are tolerated by the pipeline.
