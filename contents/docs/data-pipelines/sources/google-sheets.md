---
title: Linking Google Sheets as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: GoogleSheets
---

The Google Sheets connector can link your spreadsheets in to PostHog to be queryable.

## Syncing a worksheet

Each Google Sheets source in PostHog is a single spreadsheet where each worksheet is represented as a schema.

> Changing the name of a worksheet will require you to setup the schema in PostHog again to continue syncing it. We recommend not renaming worksheets.

The first row of the spreadsheet is treated as the column names for the table.

> Column headers are normalized when creating table columns — casing, spaces, and punctuation are ignored. Headers that look different in the sheet (e.g., `Task ID` and `task_id`) may collapse to the same column name. If this happens, the sync fails with an error identifying the conflicting headers. Rename one of the colliding headers in your sheet and resync.

### Configure Google Sheets

To connect to your Google Sheet, PostHog uses a Google Cloud service account. Thus, you must grant this service account access to your Google Sheet by following these steps:

1. Open your Google Sheet.
2. Navigate to **Share**.
3. Enter the service account for your PostHog region into the **Add people** field. We only require "Viewer" permissions to sync the sheet.

| Region | Service account |
| --- | --- |
| US | `google-sheets-us@posthog-external.iam.gserviceaccount.com` |
| EU | `google-sheets-eu@posthog-external.iam.gserviceaccount.com` |

The form for a new source in PostHog also shows the service account to use.

> **Existing sources:** Sources that you created with `google-sheets@posthog-external.iam.gserviceaccount.com` keep using that service account. If you change such a source to a different sheet, share the new sheet with the service account for your region.

Only one PostHog organization can sync a sheet at a time. To sync the same data to a second organization, make a copy of the sheet and connect the copy. When you delete a source, remove the service account from the sheet's sharing settings.

### Configuring PostHog

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.

2. Click **+ New source** and then click **Link** next to Google Sheets.

3. Enter the **Google Sheets URL** of the sheet you want to sync and hit **Next**.

4. On the next page, set up the worksheets you want to sync and modify the method and frequency as needed. Once done, click **Import**.

Once the syncs are complete, you can start using Google Sheets data in PostHog.

## Date and datetime handling

Cells formatted as dates or datetimes in Google Sheets are imported as typed `Date` or `DateTime` columns. Date-time values use the spreadsheet's time zone and are stored as UTC.

> **Note:** Columns that mix dates with text or numbers keep their display text instead of typed dates. Sheets with more than 200,000 cells also use display text for performance reasons.

Use date functions when querying date columns:

```sql
-- Do this
SELECT * FROM my_sheet WHERE toYear(date_column) = 2026

-- Not this (will fail)
SELECT * FROM my_sheet WHERE date_column = '10/13/2026'
```

For incremental syncs, existing columns remain as strings, and new rows arrive as UTC-formatted text. Run a full refresh if you want to convert existing date columns to typed dates.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Incremental and append only syncs

To enable incremental or append only syncs of your spreadsheet, we require a numerical `id` column with auto-incrementing values. This can be achieved by using the formula `=ROW()` in a column with the column header (row 1) being set to `id`. This will then sync only newly added rows to PostHog
