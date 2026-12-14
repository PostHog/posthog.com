---
title: Linking Pulumi as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PulumiCloud
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

[Pulumi Cloud](https://www.pulumi.com/product/pulumi-cloud/) is the managed control plane for Pulumi infrastructure as code. This connector pulls your stacks and their tags, their full update history, Pulumi Deployments runs, the Insights resource index, policies and policy issues, organization members and teams, daily resources under management, and organization audit logs into the PostHog data warehouse, so you can measure deployment frequency, change-failure rate, and lead time for infrastructure changes alongside your product data.

## Prerequisites

You need a Pulumi Cloud account and an access token for a member of the organization you want to sync. The **Audit logs** and **Teams** tables additionally require a Pulumi Cloud plan that includes audit logs and teams (Enterprise or Business Critical), so they're not selected for sync by default. The **Deployments** table only has data if your organization uses Pulumi Deployments.

## Adding a data source

<SourceSetupIntro />

Pulumi authenticates with an access token (it starts with `pul-`). Create a personal access token on your [access tokens page](https://app.pulumi.com/account/tokens), or an organization access token from your organization's settings, and paste it into the **Access token** field. The token inherits its owner's access, so no extra scopes are required.

The **Organization** field takes your organization name as it appears in your Pulumi Cloud console URL (`app.pulumi.com/<organization>`).

## Sync modes

<SyncModes />

**Audit logs** syncs incrementally using the API's server-side time filter, and **Stack updates** syncs incrementally by reading each stack's history newest-first and stopping at the last synced update. Both re-read a short trailing window each run so late-completing updates and boundary events are picked up. The other tables are current-state snapshots, so they sync as full refresh.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **401 Unauthorized** — the access token is invalid or has been revoked. Create a new access token in Pulumi Cloud and reconnect.
- **403 Forbidden** — the token is valid but does not have access to the requested data. Check that the token's owner is a member of the organization, and for audit logs or teams, that your plan includes them.
- **Audit logs or Teams table is empty or fails** — audit logs and teams are only available on Pulumi Cloud plans that include them (Enterprise or Business Critical). Deselect these tables if your plan does not include them.

<TroubleshootingLink />
