---
title: Linking GrowthBook as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: GrowthBook
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The GrowthBook connector syncs your feature flag, experimentation, and A/B testing data into the PostHog data warehouse. [GrowthBook](https://www.growthbook.io/) is an open-source feature flagging and experimentation platform.

## Prerequisites

You need a GrowthBook account with API access and a secret API key.

## Creating an API key

1. Sign in to your GrowthBook account.
2. Go to **Settings** > **API Keys**.
3. Create a new API key with read access to the resources you want to sync.
4. Copy the secret key.

## Adding a data source

<SourceSetupIntro />

When linking GrowthBook, you'll need:

- **API key** – the secret key created under **Settings** > **API Keys** in your GrowthBook dashboard.

## Available tables

| Table                       | Description                                                                                                    | Sync method  |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------ |
| `features`                  | Feature flags with default values, targeting rules, environments, and revision metadata                        | Full refresh |
| `experiments`               | Experiments with hypotheses, variations, phases, analysis settings, and status                                 | Full refresh |
| `metrics`                   | Legacy metric definitions with data sources, query settings, and measurement behavior                          | Full refresh |
| `fact_tables`               | Fact table definitions with SQL, identifier columns, and data source references                                | Full refresh |
| `fact_metrics`              | Metrics built from fact tables, including numerator, denominator, and analysis settings                        | Full refresh |
| `segments`                  | Reusable experiment populations defined by queries or fact table filters                                       | Full refresh |
| `dimensions`                | Query-based dimensions for grouping experiment results                                                         | Full refresh |
| `projects`                  | Projects that organize feature flags, experiments, and access settings                                         | Full refresh |
| `environments`              | Feature flag environments and their default states, project scopes, and parent environments                    | Full refresh |
| `saved_groups`              | Reusable targeting groups defined by attribute values or conditions                                            | Full refresh |
| `data_sources`              | Data source definitions with identifier types and experiment assignment queries                                | Full refresh |
| `members`                   | Organization members with global roles, project roles, and environment access                                  | Full refresh |
| `teams`                     | Teams with their members, global roles, project roles, and environment access                                  | Full refresh |
| `namespaces`                | Namespaces that split traffic so experiments in the same namespace stay mutually exclusive                     | Full refresh |
| `holdouts`                  | Holdouts that keep a persistent control group out of features and experiments                                  | Full refresh |
| `experiment_results`        | The latest completed results snapshot for each experiment, with per-variation metric results                   | Full refresh |
| `feature_revisions`         | Feature flag revisions across all features, with their status, author, rules, and publish state                | Full refresh |
| `saved_group_revisions`     | Saved group revisions with their proposed changes, reviews, and publish state                                  | Full refresh |
| `reports`                   | Saved experiment reports with their analysis settings, sharing level, and latest results                       | Full refresh |
| `contextual_bandits`        | Contextual bandits with their variations, contextual attributes, decision metric, and allocation settings      | Full refresh |
| `contextual_bandit_results` | The latest stats engine output for each contextual bandit, with overall variation weights and per-leaf results | Full refresh |

## Sync modes

<SyncModes />

All GrowthBook tables are full refresh only. The GrowthBook API doesn't expose server-side timestamp filters, so each sync reloads the full dataset.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **401 error** – your GrowthBook API key is invalid or has been revoked. Create a new key in your GrowthBook dashboard and reconnect.
- **403 error** – your API key lacks read permissions for the requested resource. Check that the key has the appropriate access in GrowthBook.

<TroubleshootingLink />
