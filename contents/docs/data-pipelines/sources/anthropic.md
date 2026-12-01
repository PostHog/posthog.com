---
title: Linking Anthropic as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Anthropic
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Anthropic connector syncs users, invites, workspaces, rate limits, spend limits, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your Anthropic Admin API key to pull your organization's Claude usage, cost, and admin data.

Create an Admin API key (prefixed `sk-ant-admin...`) in your [Anthropic Console](https://console.anthropic.com/settings/admin-keys). Only organization admins can create one, and the Admin API is not available for individual accounts.

Some tables need a Claude Enterprise key instead, created by your primary owner in [claude.ai organization settings](https://claude.ai/admin-settings/api-access). A key works with one API only, so pick the one that matches the tables you want.

The per-seat activity, cost and token usage tables, and the connector, plugin usage (`analytics_plugin_usage`), skill and summary tables, come from the Claude Enterprise Analytics API. They need a Claude Enterprise key carrying the `read:analytics` scope.

The group, group membership and custom role tables come from the Claude Enterprise user management API. They need an Admin API key carrying the `read:rbac_groups` scope for the group tables, or `read:members` for the custom role tables.

The spend limit tables (`spend_limits`, `spend_limits_effective`, and `spend_limit_increase_requests`) come from the Claude Enterprise Admin API. They need an Admin API key created in claude.ai carrying the `read:spend_limits` scope.

The plugin tables (`plugins` and `plugin_marketplaces`) come from the Claude Enterprise Plugins API. They need an Admin API key created in claude.ai carrying the `read:plugins` scope. These tables are off by default and always do a full refresh.

The dimensional cost and token usage tables (`analytics_cost` and `analytics_usage`) provide organization-wide cost and usage breakdowns by actor type, API key, workspace, model, and product. These are beta endpoints that need either a Claude Console Admin API key or a Claude Enterprise key carrying the `read:analytics` scope.

You'll be asked for:

- **Admin API key**: for example `sk-ant-admin...`.

## Sync modes

<SyncModes />

Some Anthropic tables sync incrementally, so later runs only fetch new or updated rows. The rest are full refresh.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the admin API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.
- If a Claude Enterprise table fails with an error naming a missing scope, reconnect with an Admin API key created in claude.ai that has that scope, or turn the table's sync off.

<TroubleshootingLink />
