---
title: Linking Gauge as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Gauge
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Gauge connector syncs your AI search visibility data from Gauge Chat into the PostHog data warehouse: categories, topics, tracked prompts, brands, and the answers and citations that AI models gave. The Gauge source is in beta.

## Prerequisites

You need a Gauge organization API key. Create one in [Gauge Chat](https://app.withgauge.com/) under **Settings > Integrations > API Keys**. A **Read only** key is enough.

For an agency, the key also reaches your client organizations. PostHog syncs each organization that uses Gauge Chat, and skips the others.

## Adding a data source

<SourceSetupIntro />

When linking Gauge, you'll need:

- **API key** – your Gauge organization API key, which starts with `gauge_sk_`.

PostHog checks the key when you connect. The connection fails if Gauge rejects the key, or if none of the organizations the key reaches uses Gauge Chat.

See the [Gauge API documentation](https://docs.withgauge.com/chat/api-reference/overview) for more details on the API.

## Sync modes

<SyncModes />

The `answers` and `citations` tables support incremental sync on the `day` field, but not append-only sync. By default, each incremental sync of these tables reads the last 3 days again. The other tables use full refresh.

A full refresh of `answers` or `citations` reads every day from January 1, 2024.

If a sync stops before it finishes, the next run continues from the last saved page.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

### Table details

- **organizations**: The Gauge organizations that the API key reaches: its own organization, and for an agency, its clients.
- **categories**: The markets whose prompts and AI answers Gauge tracks for each organization.
- **tags**: The tags that group tracked prompts.
- **topics**: The topics that group the tracked prompts of a category.
- **prompts**: The prompts that Gauge asks AI models on a schedule to measure how they answer.
- **brands**: The owned brands and tracked competitors of each category.
- **answers**: One row for each answer that an AI model gave to a tracked prompt on one day.
- **citations**: One row for each web page that an AI answer cited as a source.

All tables except `organizations` include an `orgId` column. The `topics`, `prompts`, `brands`, `answers`, and `citations` tables also include a `categoryId` column.

## Troubleshooting

- **Gauge rejected the API key**: The key may be revoked or expired. Create a new key, then reconnect the source.
- **Gauge denied access to an organization**: Check that the API key's organization still uses Gauge Chat.
- **None of the organizations this API key reaches uses Gauge Chat**: PostHog only syncs organizations that use Gauge Chat. Use a key from an organization that uses it.
- **Could not reach Gauge**: Try again in a moment.
- **A category is missing from a sync**: If Gauge can't find a category during a sync, PostHog skips it.

<TroubleshootingLink />
