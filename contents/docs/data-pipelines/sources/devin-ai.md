---
title: Linking Devin AI as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: DevinAI
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Devin AI connector syncs sessions, playbooks, knowledge notes, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

A Devin service user with the organization permissions for the tables that you want to sync. Some of the permissions in the list below have `Manage` or `Use` names, but PostHog uses them only to read data.

## Adding a data source

<SourceSetupIntro />

Enter your Devin service user API key and organization ID to sync your Devin data.

Create a service user API key (prefixed `cog_`) in your [Devin organization settings](https://app.devin.ai/settings). Give the service user the organization-level permission for each table that you want to sync:
- `ViewOrgSessions` - Sessions, session insights, and session messages
- `ViewOrgConsumption` - Daily consumption of agent compute units (ACUs), per organization and per user
- `ManageAccountKnowledge` - Playbooks and knowledge notes
- `UseDevinSessions` - Knowledge folders
- `Read` - Repositories
- `ViewOrgAutomations` - Automations
- `ViewOrgMembership` - Members, and the per-user consumption that PostHog gets for each member
- `ManageOrgSecrets` - Secrets (metadata only; values are never synced)

The per-user consumption table needs both `ViewOrgConsumption` and `ViewOrgMembership`. If the service user does not have the permission for a table, the sync for that table fails with a missing-permission error. The other tables continue to sync.

Your organization ID is the `org-...` identifier shown in your Devin organization settings.

You'll be asked for:

- **API key**: for example `cog_...`.
- **Organization ID**: for example `org-...`.

## Sync modes

<SyncModes />

All Devin AI tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table sync fails with a missing-permission error, the service user does not have the permission for that table. Give the permission in your Devin organization settings, then reconnect the source.

<TroubleshootingLink />
