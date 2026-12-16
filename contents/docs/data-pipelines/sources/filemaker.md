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
import InboundIpAddresses from "../_snippets/inbound-ip-addresses.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The FileMaker connector syncs the tables of a hosted FileMaker database into the [PostHog Data Warehouse](/docs/data-warehouse) through FileMaker Server's [OData API](https://help.claris.com/en/odata-guide/content/index.html). Each table occurrence becomes its own warehouse table.

## Prerequisites

You need a database (file) that is hosted on FileMaker Server. PostHog must be able to reach the server over HTTPS from the public internet.

You also need one of these sets of credentials:

- **Username and password** - A FileMaker account whose privilege set has the `fmodata` extended privilege and can view the records you want to sync.
- **OttoFMS API key** - An OttoFMS Data API key for the database. PostHog sends its requests through the OttoFMS proxy on your server.

## Adding a data source

<SourceSetupIntro />

When linking FileMaker, enter:

- **Server URL** - The HTTPS address of your FileMaker Server, for example `https://fms.example.com`. You can include a port, but not a path. If you leave out `https://`, PostHog adds it.
- **Authentication method** - Select **Username and password** or **OttoFMS API key**, then enter the credentials.
- **Database** - After you enter the server URL and credentials, PostHog lists the databases that the credentials can open. Pick one from the list. If the list is empty, type the database name.

<InboundIpAddresses />

## Sync modes

Every table supports full refresh, incremental, and append-only syncs. See [sync methods](/docs/data-pipelines/sources#sync-methods) for more guidance.

Incremental and append-only syncs filter on the server. You can use these fields:

- **Timestamp fields** - PostHog recommends the field that FileMaker marks as the record's version, such as the modification timestamp. This field captures new and edited records.
- **`ROWID`** - Picks up new records, but not edits. `ROWID` restarts when the records are imported into a new file.

An incremental sync on a timestamp field skips records where that field is empty.

If a sync is interrupted, it resumes after the last record it synced.

## Supported tables

PostHog reads the tables and their fields from the database's OData metadata. Each table also gets the `ROWID` and `ROWMODID` columns. PostHog uses the table's primary key from the metadata. If the table has no primary key, PostHog uses `ROWID`.

Container fields are not synced.

## Configuration

<SourceParameters />

## Troubleshooting

- **FileMaker rejected the credentials (401)** - Check the credentials. For a username and password, check that the account's privilege set has the `fmodata` extended privilege.
- **OttoFMS API key does not have access to the database** - Use an OttoFMS API key that was created for this database.
- **FileMaker could not open the database (802)** - Check the database name and that the file is hosted on FileMaker Server.
- **FileMaker table not found (-1020)** - The table was renamed or deleted, or the account can no longer see it.
- **FileMaker field not found (8309)** - A field that the table syncs was renamed or deleted. Refresh the table's columns.
- **Response that is not JSON** - Check that the server URL points at FileMaker Server.
- **Response exceeded the size limit** - Turn off columns with large values for the table, then sync again.
- **Invalid FileMaker Server URL** - Enter the server's HTTPS address without a path.
- **Server is busy or unavailable** - Try again in a few minutes.

<TroubleshootingLink />
