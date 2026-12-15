---
title: Linking Hasura as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Hasura
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Hasura connector syncs the tables and views exposed by your Hasura GraphQL Engine into the PostHog data warehouse, so you can query them alongside your product data. PostHog discovers your tables and views with a GraphQL introspection query against the [Hasura GraphQL API](https://hasura.io/docs/2.0/api-reference/graphql-api/overview/).

It works with both Hasura Cloud and self-hosted Hasura v2.

## Prerequisites

You need:

- Your Hasura GraphQL endpoint, e.g. `https://my-project.hasura.app/v1/graphql`. It must use HTTPS and be reachable from the public internet.
- Your Hasura admin secret (the `HASURA_GRAPHQL_ADMIN_SECRET` value).

On Hasura Cloud, you can find both on your project's **General** settings page.

## Adding a data source

<SourceSetupIntro />

When linking Hasura, provide:

1. **GraphQL endpoint** - Your Hasura GraphQL endpoint URL.
2. **Admin secret** - Your Hasura admin secret. PostHog sends it in the `x-hasura-admin-secret` header.

PostHog checks the endpoint before connecting:

- Plain `http://` URLs are rejected. If you leave out the scheme, PostHog adds `https://`.
- If you enter only the project URL with no path (e.g. `https://my-project.hasura.app`), PostHog appends `/v1/graphql`.
- The URL can't contain a user name or password.
- Localhost, private IP addresses, internal domains, and cloud metadata hosts are rejected.
- Redirects aren't followed.

If you change the endpoint on an existing source, you need to re-enter the admin secret.

PostHog reads with the admin role, so it sees every table Hasura tracks.

## Sync modes

<SyncModes />

Tables with a primary key support incremental and append-only syncs on a timestamp, date, or integer column. Supported Hasura scalar types are `timestamptz`, `timestamp`, `date`, `datetimeoffset`, `datetime2`, `Int`, `bigint`, and `smallint`. Each page is ordered by the incremental column, so pick a column with a database index.

The following sync with a full refresh only:

- Views
- Tables without a primary key
- Tables whose primary key includes a column that references a Hasura enum table

Array (list) columns are synced, but you can't use them as the incremental column.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Limitations

- Only Hasura sources using the `hasura-default` naming convention are supported. The `graphql-default` naming convention isn't supported.
- Sources that put their root fields under a namespace aren't supported.
- A single response larger than 256 MB fails. This can happen with very wide rows.
- Tables with no primary key and no orderable column can't be synced.

## Troubleshooting

- **Hasura rejected the admin secret** - Check the admin secret on your Hasura project, then reconnect.
- **Your Hasura endpoint refused the request** - This HTTP 403 comes from a proxy, firewall, or IP allowlist in front of Hasura, not from Hasura itself. Allow requests from PostHog.
- **Your Hasura source uses the graphql-default naming convention** - Switch the source to the `hasura-default` naming convention.
- **Your Hasura source puts its root fields under a namespace** - Remove the namespace in Hasura.
- **Hasura doesn't expose this table right now** - PostHog retries this first. If it persists, check that the table is tracked in Hasura and that your Hasura metadata is consistent.
- **Your database stopped a query on its statement timeout** - Views, tables without a primary key, and incremental columns without an index get slower the deeper the sync goes. Add a primary key or index, or raise the statement timeout.
- **This table can no longer sync incrementally on the chosen column** - Pick another incremental column or switch to full refresh.

<TroubleshootingLink />
