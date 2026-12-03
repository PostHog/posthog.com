---
title: Linking ShapelessAI as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: ShapelessAI
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The ShapelessAI connector pulls your connected social accounts, posts, agent jobs, tags, and daily metrics from ShapelessAI into the PostHog Data warehouse, so you can analyze your social media publishing alongside your product data.

<CalloutBox icon="IconInfo" title="Beta" type="fyi">

The ShapelessAI source is in beta.

</CalloutBox>

## Prerequisites

You need a ShapelessAI account and an API key with the `read` scope.

## Adding a data source

<SourceSetupIntro />

When linking ShapelessAI, you'll need:

- **API key** – create one in ShapelessAI under [**Settings** > **API keys**](https://shapelessai.com/studio/api-keys). Give the key only the `read` scope. The key starts with `slk_`.

## Sync modes

<SyncModes />

All ShapelessAI tables use full refresh, except `daily_metrics`, which supports incremental sync on the `date` field.

| Table                | Sync method               |
| -------------------- | ------------------------- |
| `connections`        | Full refresh              |
| `posts`              | Full refresh              |
| `jobs`               | Full refresh              |
| `tags`               | Full refresh              |
| `daily_metrics`      | Full refresh, incremental |
| `connection_metrics` | Full refresh              |

On each incremental sync, `daily_metrics` re-reads the 7 days before the last synced date, because reach and engagement for a day can still change after the day ends. Use **Incremental** rather than **Append only** for this table – append mode adds duplicate rows for the re-read days.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

| Table                | Description                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `connections`        | Your connected social accounts                                                                                     |
| `posts`              | Your posts from 2024-01-01 onward, including posts scheduled up to one year ahead. Canceled posts aren't included. |
| `jobs`               | Your agent jobs                                                                                                    |
| `tags`               | Your tags                                                                                                          |
| `daily_metrics`      | Daily metrics, one row per date                                                                                    |
| `connection_metrics` | Metrics for each connected account, one row per account                                                            |

## Troubleshooting

- If you see an authentication error (401), ShapelessAI didn't accept your API key. Create a new key under **Settings** > **API keys** in ShapelessAI, then reconnect the source.
- If you see a forbidden error (403), your API key has no `read` scope. Create a key with the `read` scope, then reconnect the source.

<TroubleshootingLink />
