---
title: Linking GitGuardian as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Gitguardian
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The [GitGuardian](https://www.gitguardian.com) connector syncs your secret incidents, their occurrences, monitored sources, honeytokens, members, teams, and audit logs into PostHog, so you can track exposure volume, remediation time, and per-repository risk alongside your other engineering data.

## Prerequisites

You need a GitGuardian workspace and an API token. Reading incidents requires a token with at least the Manager access level. EU and self-hosted GitGuardian instances are also supported.

## Adding a data source

<SourceSetupIntro />

When linking GitGuardian, you'll need:

- **API token** – create a service account token (recommended for unattended syncs) or a personal access token in your [GitGuardian API settings](https://dashboard.gitguardian.com/api). Grant the read scopes for the tables you want to sync (see [Token scopes](#token-scopes)).
- **API URL** _(optional)_ – leave blank for the US SaaS instance. Workspaces on the EU instance should set it to `https://api.eu1.gitguardian.com`; self-hosted instances should enter their own API URL (must be HTTPS).

### Token scopes

Each table needs the read scope below. A table that is in more than one row needs all of those scopes.

| Scope                   | Tables                                                                                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `incidents:read`        | `secret_incidents`, `secret_occurrences`, `secret_incident_activity_logs`, `secret_incident_notes`, `secret_incident_leaks`, `secret_detectors`, `public_secret_incidents` |
| `sources:read`          | `sources`, `team_sources`                                                                                                                                                  |
| `honeytokens:read`      | `honeytokens`, `honeytoken_events`, `honeytoken_activity_logs`                                                                                                             |
| `members:read`          | `members`                                                                                                                                                                  |
| `teams:read`            | `teams`, `team_memberships`, `team_sources`                                                                                                                                |
| `custom_tags:read`      | `custom_tags`                                                                                                                                                              |
| `audit_logs:read`       | `audit_logs`                                                                                                                                                               |
| `public-perimeter:read` | `public_developers`                                                                                                                                                        |

## How tables sync

The [Supported tables](#supported-tables) section below lists every table with its description and sync method.

**Incremental** syncs on `secret_incidents`, `secret_occurrences`, and `public_secret_incidents` use a 7-day lookback window. Rows are detected with an immutable `date` timestamp, but triage fields like `status`, `resolved_at`, and `presence` keep changing afterwards. The lookback re-reads recently detected rows each sync to pick up those late changes; merge deduplication on the row `id` prevents duplicates. Status changes on rows older than the lookback window are only recaptured by a full refresh. `audit_logs` rows do not change, so that table syncs incrementally on `date` without a lookback.

**Full refresh** tables reload all data on each sync. These are typically small and have no stable timestamp to sync on.

Some tables are off by default. Turn them on when you select the tables to sync:

- `secret_incident_activity_logs`, `secret_incident_notes`, `secret_incident_leaks`, and `honeytoken_activity_logs` make at least one API request for each incident or honeytoken. On large workspaces, they use more of your GitGuardian API quota.
- `audit_logs` needs the `audit_logs:read` scope, which GitGuardian does not grant to every token.
- `public_secret_incidents` and `public_developers` need the GitGuardian Public Monitoring product.

## Sync modes

<SyncModes />

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If syncs fail with an authorization error, the token was likely revoked or expired. Create a fresh token in your GitGuardian API settings and reconnect.
- If a specific table reports a permission error, the token is missing that table's read scope, or (for incidents) the token's access level is below Manager. Update the token's scopes and access level, then retry.
- GitGuardian rate-limits API tokens and enforces monthly call quotas. Large initial backfills on busy workspaces may be slowed down by rate limiting; syncs back off and retry automatically.

<TroubleshootingLink />
