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

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The PayFit connector syncs collaborators, contracts, absences, meal vouchers, health insurance and provident fund contracts, and more into the PostHog data warehouse, so you can analyze them alongside your product data.

## Prerequisites

Credentials that can read the data you want to sync. PostHog only reads data, so read access is enough.

## Adding a data source

<SourceSetupIntro />

Enter your PayFit API key to pull your HR and payroll data.

You can create an API key from the **API access** tab on the [integrations page](https://app.payfit.com/integrations/hub/api) of your PayFit admin account. Grant it all the scopes below so every table can sync:

| Scope | Tables |
| --- | --- |
| `collaborators:read` | `collaborators` |
| `contracts:read` | `contracts` |
| `time:read` | `absences`, `contracts_worked_time` |
| `contracts:payslips:read` | `payslips` |
| `accounting:read` | `accounting_entries` |
| `collaborators:meal-vouchers:read` | `meal_vouchers` |
| `health-insurance:read` | `health_insurance_contracts`, `provident_fund_contracts` |

The `company` and `payroll_status` tables don't need a scope.

The `accounting_entries`, `contracts_worked_time`, `meal_vouchers`, `health_insurance_contracts`, and `provident_fund_contracts` tables are only available for companies in France.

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
- If a table syncs no rows, the credential may not have access to that data. Check its permissions, then reconnect the source.
- If your company isn't in France, the `accounting_entries`, `contracts_worked_time`, `meal_vouchers`, `health_insurance_contracts`, and `provident_fund_contracts` tables can sync no rows or fail. The error can say that the API key is missing a scope, even when it has all the scopes. Turn off sync for these tables. A new API key doesn't fix this.

<TroubleshootingLink />
