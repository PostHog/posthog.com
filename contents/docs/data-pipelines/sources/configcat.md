---
title: Linking ConfigCat as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: ConfigCat
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The ConfigCat connector syncs your feature-flag account structure into the PostHog data warehouse. This includes your organizations, products, configs, environments, feature flags and their values, members, tags, and audit logs.

## Prerequisites

You need a ConfigCat account with **Public Management API credentials**. These are a username and password pair — separate from your SDK keys — that grant read access to your account data through the [ConfigCat Public Management API](https://api.configcat.com/docs).

## Adding a data source

<SourceSetupIntro />

When linking ConfigCat, you'll need:

- **Public API username** – the username from your Public Management API credential.
- **Public API password** – the password from your Public Management API credential.

Create these under **Public Management API credentials** in your [ConfigCat dashboard](https://app.configcat.com/my-account/public-api-credentials).

## Sync methods

The `audit_logs` table supports incremental sync on `auditLogDateTime`. Each incremental sync fetches only the audit log entries that are newer than the last sync.

All other tables use **full refresh** syncing. The entire table is reloaded on each sync.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If you see an **authentication error** (401), your Public API credentials are invalid or have been revoked. Generate a new credential in your [ConfigCat dashboard](https://app.configcat.com/my-account/public-api-credentials), then reconnect.
- If you see a **permissions error** (403), your Public API credentials do not have access to this data. Check the credential's permissions, then reconnect.

<TroubleshootingLink />
