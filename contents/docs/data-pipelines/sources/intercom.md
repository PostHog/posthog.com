---
title: Linking Intercom as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Intercom
---

The Intercom connector syncs your Intercom workspace data into PostHog, including contacts, conversations, companies, tickets, activity logs, and more.

## Adding a data source

1. Go to the [Data pipeline page](https://app.posthog.com/data-management/sources) and the **Sources** tab in PostHog.
2. Click **+ New source** and select Intercom.
3. Select the Intercom workspace you want to link and click **Connect**.
4. _Optional:_ Add a prefix to your table names.
5. Select the tables you want to import.
6. Click **Import**.

The data warehouse then starts syncing your Intercom data. You can see details, progress, and rows synced in the [data pipeline sources tab](https://app.posthog.com/data-management/sources).

## Available tables

Some tables need a newer Intercom API version. New sources use API version 2.17, which syncs every table below. A source that uses an older API version does not show the tables that need a newer version.

| Table                        | Sync mode                                           | API version | Description                                                   |
| ---------------------------- | --------------------------------------------------- | ----------- | ------------------------------------------------------------- |
| admins                       | Full refresh                                        | All         | Workspace admins                                              |
| teams                        | Full refresh                                        | All         | Teams                                                         |
| tags                         | Full refresh                                        | All         | Tags                                                          |
| segments                     | Full refresh                                        | All         | Customer segments                                             |
| companies                    | Full refresh                                        | All         | Companies                                                     |
| company_segments             | Full refresh                                        | All         | Segments associated with each company                         |
| articles                     | Full refresh                                        | All         | Help center articles                                          |
| company_attributes           | Full refresh                                        | All         | Custom company-level data attributes                          |
| contact_attributes           | Full refresh                                        | All         | Custom contact-level data attributes                          |
| help_centers                 | Full refresh                                        | All         | Help center sites                                             |
| collections                  | Full refresh                                        | All         | Help center collections                                       |
| ticket_types                 | Full refresh                                        | All         | Ticket types                                                  |
| ticket_states                | Full refresh                                        | All         | Ticket states, with their customer-facing and internal labels |
| subscription_types           | Full refresh                                        | All         | Subscription types that contacts can opt in to or out of      |
| news_items                   | Full refresh                                        | All         | News items published to newsfeeds                             |
| newsfeeds                    | Full refresh                                        | All         | Newsfeeds                                                     |
| contact_notes                | Full refresh                                        | All         | Notes associated with contacts                                |
| calls                        | Full refresh                                        | 2.15+       | Phone calls                                                   |
| company_notes                | Full refresh                                        | 2.15+       | Notes associated with companies                               |
| brands                       | Full refresh                                        | 2.15+       | Workspace brands, including the default brand                 |
| away_status_reasons          | Full refresh                                        | 2.15+       | Reasons that admins can select when they are away             |
| conversation_attributes      | Full refresh                                        | 2.16+       | Conversation data attributes, including archived attributes   |
| audiences                    | Full refresh                                        | 2.16+       | Saved audiences                                               |
| content_snippets             | Full refresh                                        | 2.16+       | Content snippets that Fin and Copilot use                     |
| data_connectors              | Full refresh                                        | 2.16+       | Data connector configurations                                 |
| office_hours_schedules       | Full refresh                                        | 2.16+       | Office hours schedules                                        |
| office_hours_exceptions      | Full refresh                                        | 2.16+       | Dates that override the regular office hours of a schedule    |
| contact_activities           | Full refresh                                        | 2.17        | Contact lifecycle events, such as created, merged, or deleted |
| deleted_contacts             | Full refresh                                        | 2.17        | Contacts that are archived, blocked, merged, or deleted       |
| folders                      | Full refresh                                        | 2.17        | Folders for articles and other content                        |
| dynamic_contents             | Full refresh                                        | 2.17        | Help center content with a variation for each locale or brand |
| contacts                     | Incremental (`updated_at`)                          | All         | Contacts and leads                                            |
| conversations                | Incremental (`updated_at`)                          | All         | Customer conversations                                        |
| tickets                      | Incremental (`updated_at`)                          | All         | Support tickets                                               |
| activity_logs                | Incremental (`created_at`)                          | All         | Admin activity logs                                           |
| conversation_parts           | Incremental (`updated_at`, via parent `updated_at`) | All         | Individual messages within conversations                      |
| conversation_handling_events | Incremental (`timestamp`, via parent `updated_at`)  | 2.15+       | Teammate pause and resume events within conversations         |
| macros                       | Incremental (`updated_at`)                          | 2.16+       | Macros (saved replies)                                        |
| conversation_hitl_events     | Incremental (`created_at`, via parent `updated_at`) | 2.17        | Human-in-the-loop events within conversations                 |

## Sync modes

Intercom tables support both full refresh and incremental syncing depending on the table:

- **Full refresh** – Re-imports all records from Intercom on every sync. Used for all tables that the table above does not mark as incremental. For these tables, Intercom's API does not support server-side filtering by timestamp.

- **Incremental** – Only imports records modified since the last sync. Available for contacts, conversations, tickets, activity_logs, macros, conversation_parts, conversation_handling_events, and conversation_hitl_events. Contacts, conversations, tickets, activity_logs, and macros use a server-side `updated_at` or `created_at` filter, so only changed data is fetched.

conversation_parts, conversation_handling_events, and conversation_hitl_events are child tables of conversations. The incremental field in the table above is the field that PostHog shows for the table. To find changed data, the sync uses the `updated_at` field of the parent conversation. It fetches these tables only for conversations that changed since the last sync.

When you enable incremental sync for a supported table:

1. The first sync performs a full import to establish a baseline.
2. Subsequent syncs only fetch records modified since the last sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
