---
title: Linking SafeBase as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: SafeBase
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The SafeBase connector syncs your Trust Center access requests and accounts into the PostHog data warehouse. Use it to see which companies ask for access to your security documents, and to analyze those requests alongside your product data.

## Prerequisites

You need a SafeBase account that can create API keys. The connector only reads data, so the key only needs the `accounts:view` scope.

## Adding a data source

<SourceSetupIntro />

When linking SafeBase, you need:

- **API key** - Create an API key in SafeBase with the `accounts:view` scope, then enter it in PostHog's **API key** field. See the [SafeBase API reference](https://docs.safebase.io/reference) for more information.

## Sync modes

<SyncModes />

All SafeBase tables support **Full refresh** only. The SafeBase API has no filter for new or updated records, so incremental and append-only syncs aren't supported. Each sync reloads the whole table, so a change to a request's status shows after the next sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

The `access_requests` table includes requests with every status: pending, approved, and declined.

The `accounts` table includes the `sfdcAccountId` field when an account is linked to Salesforce in SafeBase. Use it to join SafeBase accounts to your CRM data. The SafeBase API returns at most 500 pages of 100 accounts, so the connector syncs up to 50,000 accounts.

## Troubleshooting

- **Authentication or access error** - SafeBase returns `403 Forbidden` both for an invalid key and for a key without the `accounts:view` scope. Create a key with that scope, then reconnect the source.
- **Can't reach the SafeBase API** - If credential validation reports a connection failure or an unexpected status code, try again in a few minutes.

<TroubleshootingLink />
