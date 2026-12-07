---
title: Linking Workday as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Workday
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Workday connector syncs workers, jobs, job profiles, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Pull your Workday HCM data over the Workday REST API.

Register an API client for integrations in Workday (**Register API Client for Integrations**) with the `staffing` scope, then paste its client ID, client secret, and refresh token below.

Some tables need more access than the `staffing` scope gives. To sync one of these tables, give the API client the permission in the table below:

| Table                              | Permission                                                               | Synced by default |
| ---------------------------------- | ------------------------------------------------------------------------ | ----------------- |
| `worker_time_blocks`               | `Time Tracking` scope                                                    | On                |
| `worker_pay_slips`                 | `Core Payroll` scope                                                     | On                |
| `worker_organizations`             | `Organizations and Roles` scope                                          | Off               |
| `supervisory_organization_members` | `Organizations and Roles` scope                                          | Off               |
| `worker_time_off_entries`          | `Time Off and Leave` scope                                               | Off               |
| `worker_service_dates`             | `Worker Data: Service Dates` domain, for the API client's security group | Off               |

PostHog cannot check these permissions before a sync, so the last four tables are off by default. Give the API client the permission first, then turn the table on. If the permission is missing, that table does not sync.

Your hostname and tenant are the first two parts of your Workday URL - for `https://wd2-impl-services1.workday.com/acme_pt1`, the hostname is `wd2-impl-services1.workday.com` and the tenant is `acme_pt1`.

You'll be asked for:

- **Hostname**: for example `wd2-impl-services1.workday.com`.
- **Tenant**: for example `acme_pt1`.
- **Client ID**
- **Client secret**
- **Refresh token**

## Sync modes

<SyncModes />

All Workday tables are full refresh. Each sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the client secret is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.

<TroubleshootingLink />
