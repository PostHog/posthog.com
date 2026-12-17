---
title: Linking FileMaker as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: FileMaker
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The FileMaker connector syncs the tables of a hosted FileMaker database into the PostHog data warehouse through the FileMaker Server OData API, so you can query your business data alongside your product data. Each table occurrence in the database becomes its own warehouse table, with your field names as columns.

## Prerequisites

You need:

- A FileMaker database hosted on FileMaker Server, with [OData access enabled](https://help.claris.com/en/odata-guide/content/enable-access.html).
- A server that is reachable over HTTPS from the internet. Plain `http://` addresses and internal network addresses are not supported.
- A FileMaker account whose privilege set has the `fmodata` extended privilege and can view the records you want to sync. If your server runs OttoFMS, you can use an OttoFMS Data API key for the database instead.

## Adding a data source

<SourceSetupIntro />

When linking FileMaker, provide:

1. **Server URL**: the address of your FileMaker Server, for example `https://fms.example.com`. Enter the server address only, without a path.
2. **Authentication method**: choose **Username and password** for a FileMaker account, or **OttoFMS API key** for an OttoFMS Data API key. With an OttoFMS key, PostHog sends its requests through the OttoFMS proxy.
3. **Database**: pick the database from the list. The list shows the databases that your credentials can open, without the `.fmp12` extension. If the list is empty, type the database name.

PostHog then lists every table occurrence in the database that your account can see.

## Sync modes

<SyncModes />

Incremental and append syncs filter on a timestamp field on the server. When a table has a modification timestamp field, PostHog recommends it as the incremental field. Records with an empty value in the incremental field are not synced in these modes.

You can also use `ROWID` as the incremental field for append syncs. `ROWID` only finds new records, not edits, so use it only for tables whose records do not change. FileMaker gives records new `ROWID` values when you import them into a new file.

Each table uses its primary key from FileMaker when it has one. Otherwise it uses `ROWID`. Every row also has the `ROWID` and `ROWMODID` columns.

Container fields are not synced.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **FileMaker rejected the credentials**: check the username and password, and check that the account's privilege set has the `fmodata` extended privilege.
- **The OttoFMS API key does not have access to this database**: OttoFMS keys belong to one database. Use a key that you created for this database.
- **FileMaker Server could not open the database**: check that the file is hosted and that its name did not change.
- **A table or field was not found**: it was renamed or deleted, or the account can no longer see it. For a missing field, refresh the table's columns in PostHog.
- **FileMaker Server returned an unexpected response**: check that the server URL points at FileMaker Server, not at a login page or another web server.
- **A FileMaker response was larger than PostHog accepts**: turn off the columns with large values for the table, then sync again.
- **FileMaker Server is busy or unavailable**: the server rate limited the request or returned a server error. Try again in a few minutes.

<TroubleshootingLink />
