---
title: Linking Smartsheet as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Smartsheet
---

Enter your Smartsheet API access token to pull your Smartsheet data into the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Smartsheet.
3. Generate a personal access token under **Personal Settings → API Access** in your [Smartsheet account](https://app.smartsheet.com). The token inherits your account's read access. The `users` and `events` tables require a system administrator account, and `events` also requires the Event Reporting add-on.
4. Back in PostHog, paste the token in the `Access token` field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Smartsheet data in PostHog.

## Available tables

| Table               | Description                                                                             | Sync method  |
| ------------------- | --------------------------------------------------------------------------------------- | ------------ |
| `sheets`            | Sheets in your account                                                                  | Full refresh |
| `reports`           | Reports in your account                                                                 | Full refresh |
| `workspaces`        | Workspaces in your account                                                              | Full refresh |
| `users`             | Users in your account (requires a system administrator account)                         | Full refresh |
| `contacts`          | Contacts in your account                                                                | Full refresh |
| `templates`         | Templates in your account                                                               | Full refresh |
| `sheet_rows`        | Row data with cells for each sheet (join cell `columnId` to `sheet_columns`)            | Incremental  |
| `sheet_columns`     | Column definitions for each sheet                                                       | Full refresh |
| `events`            | Organization activity stream (requires system administrator and Event Reporting add-on) | Incremental  |
| `groups`            | Groups in your organization                                                             | Full refresh |
| `group_members`     | Members of each group                                                                   | Full refresh |
| `report_columns`    | Column definitions for each report                                                      | Full refresh |
| `report_scope`      | Source sheets and workspaces of each report                                             | Full refresh |
| `sheet_shares`      | Users and groups that each sheet is shared with, and their access level                 | Full refresh |
| `report_shares`     | Users and groups that each report is shared with, and their access level                | Full refresh |
| `workspace_shares`  | Users and groups that each workspace is shared with, and their access level             | Full refresh |
| `sheet_discussions` | Discussions on each sheet and its rows, with their comments                             | Full refresh |
| `sheet_attachments` | Metadata of files and links attached to each sheet, its rows, and its comments          | Full refresh |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
