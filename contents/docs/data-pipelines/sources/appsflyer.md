---
title: Linking AppsFlyer as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: AppsFlyer
---

Enter your AppsFlyer credentials to pull aggregate reports, raw data reports, reinstall reports, postback reports, the Master API report, the SKAN performance and postbacks reports, and the account audit logs into the PostHog Data Warehouse. Each source connects to a single AppsFlyer app.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to AppsFlyer.
3. In AppsFlyer, go to your **account menu** > **Security center** > **AppsFlyer API tokens** and copy your **API token (V2)**. Your account must have an active Pull API subscription.
4. In AppsFlyer, open **My apps** and copy the **App ID** shown under the app name, for example, `id123456789` for iOS or `com.example.app` for Android.
5. Back in PostHog, enter the **App ID** and **API token (V2)**, then click **Next**.
6. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using AppsFlyer data in PostHog.

The raw data tables and the `master_report` table need an AppsFlyer subscription that includes them. The Protect360 tables (`blocked_installs`, `blocked_in_app_events`, and `post_attribution_installs`) need the Protect360 add-on. The `skan_performance_report` and `skan_postbacks_report` tables need the SKAN add-on and are only available for iOS apps. The `audit_logs` table needs an AppsFlyer premium account. All of these tables start unselected.

## Sync behavior

Each source connects to a single AppsFlyer app. To import data from multiple apps, create a separate source for each one.

### Aggregate reports

The `daily_report`, `geo_report`, and `partners_report` tables sync incrementally on the `date` field.

- The first sync can pull up to about 1,000 days of history. This is the maximum date range of the AppsFlyer aggregate Pull API.
- AppsFlyer finalizes aggregate data about 48 hours after the UTC day ends. Each incremental sync fetches the last two days again to get late data. Rows with the same primary key are merged.

### Raw data reports

The install, in-app event, uninstall, reinstall, and ad revenue tables sync incrementally on the `event_time` field. This includes their organic and retargeting versions, and the `blocked_installs` and `blocked_in_app_events` tables.

- AppsFlyer limits raw data to the last 90 days, so the first sync reads the last 90 days.
- The connector requests raw data in 7-day windows. Each incremental sync fetches the last 7 days again.
- AppsFlyer returns a maximum of 1,000,000 rows for each request and drops the rest without an error. If a 7-day window has more rows than this, the table is missing rows for that window.

The `post_attribution_installs` table has no incremental field. AppsFlyer adds a row to this report when it detects fraud, which can occur after the install date. Each sync reads the full 90-day window again.

### Postback reports

The `install_postbacks`, `in_app_event_postbacks`, `retargeting_install_postbacks`, and `retargeting_in_app_event_postbacks` tables have no incremental field. One event can be sent to several partners, and a failed postback is sent again, so the same event key can appear in multiple rows. An incremental merge would collapse these rows, so the postback tables sync the full 90-day window each time.

### SKAN performance report

The `skan_performance_report` table syncs Apple SKAdNetwork (SKAN) postback data for iOS apps. It syncs incrementally in 30-day windows.

- The first sync can pull up to 365 days of history.
- AppsFlyer finalizes SKAN data about 3 days after the UTC day, so the sync window ends 3 days before today.
- SKAN postbacks can arrive up to 45 days after install. Each incremental sync re-reads the last 45 days.
- AppsFlyer returns a maximum of 250,000 rows per request. If a 30-day window exceeds this, the table is missing rows for that window.

### SKAN postbacks report

The `skan_postbacks_report` table syncs SKAN postback counts for iOS apps, grouped by the day each postback arrived at AppsFlyer rather than by install day. It syncs incrementally on the `arrival_date` field in 30-day windows.

- The first sync can pull up to 365 days of history.
- The sync window ends yesterday. Each incremental sync re-reads the last 3 arrival days.
- AppsFlyer returns a maximum of 200,000 rows per request. If a 30-day window exceeds this, the table is missing rows for that window.
- The table holds SKAN 4 postbacks. SKAN 3 postbacks have empty SKAN 4 columns.

### Audit logs

The `audit_logs` table syncs the audit log of the AppsFlyer account, such as logins and changes to settings. The entries belong to the account, not to one app, so each source for the same account syncs the same entries. It syncs incrementally on the `date_time` field.

- AppsFlyer refuses requests that reach more than 180 days back, so the first sync reads about the last 180 days.
- The connector requests one day at a time. Each incremental sync fetches the last day again.
- AppsFlyer returns a maximum of 10,000 entries for each day. If a day has more entries than this, the table is missing entries for that day.
- If the account is not a premium account, AppsFlyer returns HTTP `403`.

### Master API report

The `master_report` table syncs incrementally on the `install_time` field.

- The first sync pulls up to 365 days of history, in 31-day windows.
- The LTV values in this report change after the install date. Each incremental sync fetches the last 31 days again.

## Troubleshooting

### Daily report API quota exhausted

AppsFlyer limits the number of Pull API reports that you can get each day, for each report and app. The quotas reset at 00:00 UTC. For the limits, see AppsFlyer's [report generation quotas](https://support.appsflyer.com/hc/en-us/articles/207034366-Report-generation-quotas-rate-limitations).

If setup reports that your AppsFlyer account has used up its daily report API quota, try connecting again after the quota resets. This message indicates a quota limit, so changing valid credentials won't resolve it.

AppsFlyer can return HTTP `403` or `429` with `limit reached` in the response body when the quota is exhausted. PostHog retries sync requests that receive these responses. If the sync still fails, run it again after 00:00 UTC.

A sync can also fail with "AppsFlyer rejected the report request." PostHog doesn't retry this error. It can occur when the daily quota for that report is used up. Run the sync again after 00:00 UTC. If it fails again, check that your subscription includes the report.

### Invalid credentials or app access

For other authentication or access errors, check the API token (V2), your access to the app, the App ID from **My apps**, and whether your AppsFlyer subscription includes the report that you sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
