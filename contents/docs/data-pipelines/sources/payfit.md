---
title: Linking PayFit as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: PayFit
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The PayFit connector syncs collaborators, contracts, absences, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your PayFit API key to pull your HR and payroll data.

You can create an API key from the **API access** tab on the [integrations page](https://app.payfit.com/integrations/hub/api) of your PayFit admin account. Grant it the `collaborators:read`, `contracts:read`, `time:read`, `contracts:payslips:read`, `accounting:read`, `collaborators:meal-vouchers:read`, and `health-insurance:read` scopes so every table can sync.

The `accounting_entries`, `contracts_worked_time`, `meal_vouchers`, `health_insurance_contracts`, and `provident_fund_contracts` tables are only available for companies based in France.

You'll be asked for:

- **API key**

## Sync modes

<SyncModes />

The `payroll_status`, `contracts_worked_time`, and `meal_vouchers` tables support incremental sync on `month`. All other PayFit tables are full refresh only. Each full refresh sync replaces the contents of the table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the API key is wrong, expired, or has been revoked. Create a new one, then reconnect the source.
- If a sync fails with a 403 or missing-scope error, the API key lacks a scope that table needs. Create a new key with all the scopes listed above, then reconnect the source.
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.
- If a France-only table syncs no rows, check that your company is based in France. These tables aren't available for companies outside France.

<TroubleshootingLink />
