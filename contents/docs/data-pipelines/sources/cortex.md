---
title: Linking Cortex as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Cortex
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Cortex connector pulls your service catalog data into the PostHog Data warehouse, so you can analyze your entities, scorecards, teams, and relationships alongside your product data.

[Cortex](https://www.getcortexapp.com/) is an internal developer portal and service catalog. It helps engineering teams track services, resources, and domains, measure them against scorecards, and manage team ownership and entity relationships.

## Prerequisites

You need a Cortex account with access to create API keys. The key needs read access to the catalog, scorecards, and teams you want to sync. Some tables need additional permissions:

- `Edit entities` – entity groups, team hierarchies, packages, custom data, and current on-call tables
- `View audit logs` – audit logs table
- `View Roles` – users table (not included in the built-in viewer, user, and manager key roles)
- `View Initiatives` – initiatives table

## Adding a data source

<SourceSetupIntro />

When linking Cortex, you'll need:

- **API key** – create an API key in your Cortex workspace under **Settings** > **API Keys**. The key needs read access to the catalog, scorecards, and teams you want to sync, plus any table-specific permissions listed in the prerequisites.

## Sync modes

<SyncModes />

This source is full refresh only. The Cortex API doesn't expose incremental sync filters, so all tables are fully replaced on each sync.

## Configuration

<SourceParameters />

## Supported tables

The `packages`, `audit_logs`, `custom_data`, and `current_on_call` tables aren't synced by default. Enable them when you configure the source's schemas.

<SourceTables />

## Troubleshooting

- If you see an authentication error, your Cortex API key may be invalid or revoked. Generate a new key in your Cortex workspace under **Settings** > **API Keys**, then reconnect.
- If you see a permission error, your API key doesn't have the required permissions. Some tables need permissions beyond read access, as listed in the prerequisites. Check the key's permissions in your Cortex workspace under **Settings**, then try again.

<TroubleshootingLink />
