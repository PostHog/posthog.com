---
title: Linking easybill as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Easybill
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The easybill connector syncs documents, document payments, incoming documents, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your easybill API key to sync your invoices, customers and accounting records. Generate a key from your easybill account under **username menu > Profil und Einstellungen**.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

The `documents` table supports incremental sync on `edited_at`. easybill updates `edited_at` each time a document changes, so each incremental sync fetches only the documents that changed after the last sync. You can also select full refresh for this table. The sync mode depends on your selection.

The other tables (`document_payments`, `incoming_documents`, `customers`, `positions`, `projects`, `customer_groups`, `customer_contacts`, `time_trackings`, `tasks`, and `sepa_payments`) use full refresh. Their easybill endpoints don't have a filter on the last edit, so each sync replaces the contents of these tables.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
