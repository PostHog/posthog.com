---
title: Linking Octolens as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Octolens
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Octolens connector syncs mentions, keywords, feeds, searches, search results, usage data, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

An Octolens API key with the `read` scope. PostHog only reads data, so read access is enough for most tables.

The agency tables, `agency_workspaces` and `agency_workspace_members`, also need an agency master API key. Only Octolens agency accounts have this key.

## Adding a data source

<SourceSetupIntro />

Enter your Octolens API key to pull your brand and keyword mentions.

Create a key under **Settings → API** in Octolens. A key with the `read` scope is enough for every table except the agency tables.

To sync `agency_workspaces` and `agency_workspace_members`, use an agency master API key. These tables list the client workspaces of your agency and the members of each workspace. If you do not use an agency account, do not sync these tables.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

All Octolens tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

### Rate limits

Octolens limits the API to 500 requests per hour per organization. PostHog automatically retries rate-limited requests with backoff, so syncs may slow down but should complete without intervention.

The `search_results` table sends one request per search to fetch detailed results. Workspaces with many saved searches can hit the rate limit faster. If syncs are timing out or failing intermittently, try reducing the sync frequency or disabling `search_results` if you don't need it.

<TroubleshootingLink />
