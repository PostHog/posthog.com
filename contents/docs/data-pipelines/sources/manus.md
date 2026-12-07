---
title: Linking Manus as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Manus
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Manus connector syncs your tasks, projects, project files, agents, skills, artifacts, connectors, devices, webhooks, and credit usage records into the PostHog data warehouse. Use it to analyze how your team uses Manus and what it spends in credits, alongside the rest of your product data.

The Manus source is in beta.

## Prerequisites

A Manus API key. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Manus API key to pull your tasks, projects, artifacts, skills, agents, and credit usage into the PostHog data warehouse.

Create a key on the [Developers settings](https://manus.im/app#settings/developers) page in Manus. Copy the key when you create it, because Manus shows it only one time.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

All Manus tables sync as a full refresh each run, because the Manus API doesn't filter its lists by time on the server.

The `project_files` table is fetched project by project, using the projects returned by the `projects` table. Each row includes a `project_id` column. The `usage_records` table has one row per task and change type. Manus sends timestamps as Unix seconds.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error (401), Manus didn't accept your API key. Create a new key in the Developers settings of Manus, then reconnect the source.
- If a table fails with a forbidden error (403), your Manus API key can't read that table. Turn off the table, or use a key of a user who has access to it.
- Manus pagination cursors can expire after a few minutes of inactivity, so PostHog doesn't save them between attempts. If a sync is retried, the table starts again from the beginning.

<TroubleshootingLink />
