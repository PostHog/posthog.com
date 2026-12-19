---
title: Linking Peec AI as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PeecAI
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The [Peec AI](https://peec.ai) connector syncs a Peec AI project's prompts, chats, brands, reports, agent logs, and custom classifications into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

- A Peec AI plan that includes API access.
- A Peec AI API key that can read the project you want to sync.

## Adding a data source

<SourceSetupIntro />

You'll be asked for:

- **API key**: your Peec AI API key.
- **Project ID** (optional): the Peec AI project to read from. When you enter one, PostHog sends it as `project_id` with every request.
- **Start date**: the first day to sync, in `YYYY-MM-DD` format. It must be today or earlier.

The start date applies to the `chats`, `brand_report`, `domain_report`, `url_report`, `products`, `search_fanout_queries`, and `agent_logs` tables.

## Sync modes

<SyncModes />

`chats`, `brand_report`, `domain_report`, `url_report`, and `search_fanout_queries` sync incrementally on `date`. `agent_logs` syncs incrementally on `timestamp`. These tables support incremental merge, not append. Every other table is a full refresh.

The report tables, `search_fanout_queries`, and `agent_logs` read one day at a time and re-read the two latest days on each sync, because rows for a day can still change.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

The `domain_classifications` and `url_classifications` tables hold the custom domain and URL classifications that your project defined next to the built-in ones. Each row has the classification `name`, which is unique within the project, and its badge `color`.

## Troubleshooting

<TroubleshootingLink />
