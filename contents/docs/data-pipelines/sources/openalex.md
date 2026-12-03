---
title: Linking OpenAlex as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Openalex
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The OpenAlex connector syncs works, authors, awards, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your OpenAlex API key to pull scholarly metadata.

Keys are free and take about a minute to create at [openalex.org/settings/api](https://openalex.org/settings/api).

OpenAlex indexes over 300 million works and 120 million authors, which is more than a free key's daily allowance covers. Use the filter fields to narrow the works, authors and awards tables to the records you care about, for example `authorships.institutions.lineage:i27837315` for one institution's papers. The [filtering guide](https://developers.openalex.org/guides/filtering) lists the available filter fields. Leave a filter blank to sync the whole entity.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

Two OpenAlex tables support incremental sync:

- **`works`** syncs incrementally on `publication_date`. An incremental sync gets newly published works. It does not get later edits to older works. To get those edits, run a full refresh.
- **`locations`** syncs incrementally on `ingested_at`, the time OpenAlex harvested the copy. Many older copies have no `ingested_at` value. These copies come in only on the first sync or on a full refresh.

All other OpenAlex tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
