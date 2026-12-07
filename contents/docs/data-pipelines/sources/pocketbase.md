---
title: Linking PocketBase as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PocketBase
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The PocketBase connector syncs the records of your PocketBase collections into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

- A self-hosted PocketBase instance running v0.23 or later, reachable over HTTPS from the public internet. PostHog only accepts `https` URLs and refuses localhost, private IP addresses, and internal hosts. It also rejects URLs that contain a username, password, or query string. PostHog doesn't follow redirects, so enter the final URL of your instance.
- A superuser auth token. PocketBase only lets superusers list collections.

## Adding a data source

<SourceSetupIntro />

You'll be asked for:

- **Instance URL** - The URL of your instance, for example `https://pocketbase.example.com`. You can also paste the dashboard (`/_`) or API (`/api`) URL, and PostHog strips those suffixes.
- **Superuser auth token** - A token that belongs to a record in the `_superusers` collection.

### Create a long-lived superuser token

1. Open the PocketBase dashboard.
2. Go to **Collections** > **\_superusers** and select a superuser.
3. In the record menu, choose **Impersonate**.
4. Set a long token duration, then copy the token.

If the token expires or the superuser's password changes, PocketBase rejects the token. Create a new token, then reconnect the source.

## Supported tables

PostHog creates one table per `base` and `auth` collection. It skips view collections and system collections whose names start with `_`, such as `_superusers`.

PostHog never reads `password` fields or fields marked as hidden. It stores `json` and `geoPoint` field values as JSON text.

<SourceTables />

## Sync modes

<SyncModes />

Collections with a visible `autodate` field, such as `created` or `updated`, can sync incrementally on that field. Use a field that updates whenever a record changes (e.g. `updated`) so PostHog picks up edits. Other collections use full refresh. Append-only sync isn't supported.

Incremental syncs don't include records with an empty value in the incremental field, for example records that existed before you added the autodate field. Use full refresh for those collections.

For large collections, consider adding an index on the incremental field and `id` in PocketBase, since syncs sort by them.

## Configuration

<SourceParameters />

## Troubleshooting

- **PocketBase rejected the auth token** – The token is expired or the superuser's password changed. Create a new superuser token, then reconnect the source.
- **This token does not belong to a superuser** – Create the token from a record in the `_superusers` collection.
- **Your PocketBase URL redirects to another address** – Enter the final `https` URL of your instance.
- **PocketBase can't find this collection** – The collection may have been renamed or deleted.
- **This collection can no longer sync incrementally on the chosen field** – Pick another field or switch to full refresh.

<TroubleshootingLink />
