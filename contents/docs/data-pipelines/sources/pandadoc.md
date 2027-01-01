---
title: Linking PandaDoc as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PandaDoc
---

The PandaDoc connector syncs your PandaDoc data – documents, templates, forms, contacts, and more – into the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to PandaDoc.
3. You need an API key from PandaDoc. Go to your [PandaDoc developer dashboard](https://app.pandadoc.com/a/#/settings/api-dashboard/configuration) and copy your API key. Use a production key — sandbox keys are heavily rate limited.
4. Back in PostHog, enter the key in the **API key** field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using PandaDoc data in PostHog.

## Available tables

| Table                     | Description                                                             | Sync method  |
| ------------------------- | ----------------------------------------------------------------------- | ------------ |
| `documents`               | Documents in your PandaDoc workspace                                    | Incremental  |
| `templates`               | Document templates                                                      | Full refresh |
| `forms`                   | Forms                                                                   | Full refresh |
| `contacts`                | Contacts                                                                | Full refresh |
| `members`                 | Workspace members                                                       | Full refresh |
| `document_folders`        | Document folders                                                        | Full refresh |
| `template_folders`        | Template folders                                                        | Full refresh |
| `content_library_items`   | Reusable content blocks for documents and templates                     | Full refresh |
| `workspaces`              | Active workspaces in your organization                                  | Full refresh |
| `users`                   | Users in your organization with license and workspace roles             | Full refresh |
| `product_catalog_items`   | Items in your product catalog                                           | Full refresh |
| `document_audit_trail`    | Audit trail events for each document                                    | Full refresh |
| `document_fields`         | Fields and their values for each document                               | Full refresh |
| `document_linked_objects` | CRM or third-party objects linked to documents                          | Full refresh |
| `document_details`        | Full details for each document, such as recipients, tokens, and pricing | Full refresh |
| `document_sections`       | Sections of each document                                               | Full refresh |
| `document_attachments`    | Files attached to each document                                         | Full refresh |
| `notarization_requests`   | Notarization requests                                                   | Full refresh |

**Incremental** tables sync only new or updated records on each run. The `documents` table supports `date_modified` and `date_created` as incremental cursor fields. **Full refresh** tables reload all data on each sync.

The `document_audit_trail`, `document_fields`, `document_linked_objects`, `document_details`, `document_sections`, and `document_attachments` tables fetch data for each document separately, so their syncs take longer as your number of documents increases. Documents that are deleted or still processing during a sync are skipped, and the next sync picks them up.

> **Note:** The `workspaces` and `users` tables require an organization admin API key. Without one, only those tables fail to sync (with a 403 error) while all other tables continue syncing normally.
>
> The `notarization_requests` table requires the PandaDoc Notary add-on. Without the add-on, only that table fails to sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
