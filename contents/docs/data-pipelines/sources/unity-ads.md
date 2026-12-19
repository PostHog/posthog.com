---
title: Linking Unity Ads as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: UnityAds
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Unity Ads connector syncs your Unity Ads user acquisition statistics, SKAdNetwork (SKAN) installs, advertised apps, campaigns, bids, budgets, and creatives into the PostHog data warehouse. Use it to compare ad spend and installs with what those users do in your product.

## Prerequisites

You need a Unity service account with access to your Unity Ads organization:

- To sync the statistics tables (`campaigns_daily`, `campaigns_daily_by_country`, and `skan_daily`), give the service account the **Advertise Stats API Viewer** role.
- To sync `apps`, `campaigns`, `cpi_bids`, `source_bids`, `creatives`, `creative_packs`, `campaign_budgets`, or `assigned_creative_packs`, enable the **Advertising Management API** for your organization and give the service account the **Advertise API Viewer** role.

When you pick tables, PostHog checks these roles and flags any tables your key can't access.

## Adding a data source

<SourceSetupIntro />

When linking Unity Ads, you need:

- **Organization core ID** – the numeric ID shown under **Settings** in the Unity Ads user acquisition dashboard
- **Key ID** – the key ID of your service account key
- **Secret key** – the secret key of your service account key

## Sync modes

<SyncModes />

`campaigns_daily`, `campaigns_daily_by_country`, and `skan_daily` hold one row per day and breakdown. They support incremental sync on `timestamp`. Each incremental sync reads the last 30 days again, because post-install metrics such as 7-day revenue keep changing for up to 28 days after the install.

The first sync of a statistics table reads 365 days of history. Unity keeps two years of statistics, but limits statistics requests to 30 per 30 minutes per IP address.

`apps`, `campaigns`, `cpi_bids`, `source_bids`, `creatives`, `creative_packs`, `campaign_budgets`, and `assigned_creative_packs` use full refresh. Each sync replaces the table.

## Available tables

| Table                        | Description                                                 | Synced by default |
| ---------------------------- | ----------------------------------------------------------- | ----------------- |
| `campaigns_daily`            | User acquisition statistics per day and campaign            | Yes               |
| `campaigns_daily_by_country` | User acquisition statistics per day, campaign, and country  | Yes               |
| `skan_daily`                 | Daily SKAdNetwork installs by campaign and conversion value | No                |
| `apps`                       | Apps advertised through Unity Ads                           | No                |
| `campaigns`                  | Campaign settings for each advertised app                   | No                |
| `cpi_bids`                   | Campaign cost-per-install bids by country                   | No                |
| `source_bids`                | Campaign bids by country and source app                     | No                |
| `creatives`                  | Creative assets uploaded for each advertised app            | No                |
| `creative_packs`             | Creative packs (sets of creatives) for each advertised app  | No                |
| `campaign_budgets`           | Current budget limits and spend of each campaign            | No                |
| `assigned_creative_packs`    | Creative packs that each campaign runs                      | No                |

`skan_daily` is off by default because it shares Unity's statistics rate limit with the other statistics tables. The management tables are also off by default. Turn on each management table that you want to sync. In all management tables except `apps`, the `campaignSetId` column holds the ID of the advertised app.

For field definitions, see Unity's [Statistics API](https://docs.unity.com/en-us/oas-statistics/2.0.0) and [Advertising Management API](https://docs.unity.com/en-us/oas-advertise/1.0.0) references.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **Invalid organization ID** – the organization ID must be the numeric Organization core ID from **Settings** in Unity Ads.
- **Unauthorized (401)** – Unity rejected the service account key. Create a new key and update the source.
- **Forbidden (403) on statistics tables** – give the service account the **Advertise Stats API Viewer** role.
- **Forbidden (403) on `apps`, `campaigns`, bid, budget, or creative tables** – enable the **Advertising Management API** for your organization and give the service account the **Advertise API Viewer** role.
- **Not found (404)** – Unity found no organization with that ID. Use the Organization core ID from **Settings** in Unity Ads.

<TroubleshootingLink />
