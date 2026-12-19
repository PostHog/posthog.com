---
title: Linking Partnerize as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Partnerize
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Partnerize connector syncs your partnership and affiliate marketing data – campaigns, conversions, conversion items, clicks, impressions, creatives, tracking links, participations, advertisers, commissions, voucher codes, self-bills, and reference catalogs – into PostHog, so you can join partner-driven revenue with your product analytics.

## Prerequisites

You need a Partnerize partner (publisher) account with API access.
The API credentials are available to account users under **Account settings** in the [Partnerize platform](https://console.partnerize.com).

## Adding a data source

<SourceSetupIntro />

The connector needs three values:

1. **User application key** and **User API key**: both are shown under **Account settings** in the Partnerize platform. They are used together as the username and password for the API.
2. **Publisher ID**: the ID of the partner account whose campaigns, conversions, and clicks you want to sync.

## Sync modes

<SyncModes />

The `conversions`, `conversion_items`, `clicks`, and `impressions` tables support incremental syncs using Partnerize's date filters:

- `conversions` and `conversion_items`: `conversion_time` or `last_modified`. Choosing `last_modified` also picks up status changes (for example pending to approved) on previously synced records, so it is the recommended cursor.
- `clicks`: `set_time`.
- `impressions`: `date_time`. This table holds daily impression totals per campaign and creative. Each incremental sync reads the last synced day again, so that day's totals stay current.

All other tables are full refresh only.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

If the source fails to connect, check that the user application key and user API key are copied exactly from Account settings, and that the publisher ID belongs to an account your user can access.

If the `impressions` sync fails because Partnerize has more impression rows for one day than its analytics API can return, turn off the `impressions` table. The other tables continue to sync.

<TroubleshootingLink />
