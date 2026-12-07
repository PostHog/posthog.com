---
title: Linking Ramp as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Ramp
---

The Ramp connector syncs your corporate spend data into PostHog, including transactions, reimbursements, users, cards, departments, vendors, merchants, bills, accounting data, billing statements, locations, entities, transfers, statements, cashbacks, receipts, item receipts, and spend programs.

## Adding a data source

1. Go to the [Data pipeline page](https://app.posthog.com/data-management/sources) and select the **Sources** tab.
2. Click **+ New source** and select Ramp by clicking the **Link** button.
3. Select your **Environment** from the dropdown:

| Label          | Connects to         |
| -------------- | ------------------- |
| Production     | `api.ramp.com`      |
| Sandbox (demo) | `demo-api.ramp.com` |

4. Enter your **Client ID** and **Client secret**. These come from a developer app you create in Ramp (see [Creating a developer app](#creating-a-developer-app) below).
5. Click **Next**.
6. Select the tables you want to import, set the sync method and frequency, then click **Import**.

The data warehouse then starts syncing your Ramp data. You can see details and progress in the [data pipeline sources tab](https://app.posthog.com/data-management/sources).

## Creating a developer app

To connect Ramp to PostHog, you need to create a developer app with the correct read scopes:

1. In your Ramp dashboard, go to **Settings** > **Developer API**.
2. Create a new developer app.
3. Grant the following required read scopes:

- `transactions:read`
- `reimbursements:read`
- `users:read`
- `cards:read`
- `departments:read`

To sync the other tables, also grant the read scope for each table that you want:

| Scope                     | Tables                                                                 |
| ------------------------- | ---------------------------------------------------------------------- |
| `vendors:read`            | `vendors`, `vendor_contacts`                                           |
| `merchants:read`          | `merchants`                                                            |
| `bills:read`              | `bills`, `bill_drafts`                                                 |
| `accounting:read`         | `accounting_accounts`, `accounting_fields`, `accounting_field_options` |
| `billing_statements:read` | `billing_statements`                                                   |
| `locations:read`          | `locations`                                                            |
| `entities:read`           | `entities`                                                             |
| `transfers:read`          | `transfers`                                                            |
| `statements:read`         | `statements`                                                           |
| `cashbacks:read`          | `cashbacks`                                                            |
| `receipts:read`           | `receipts`                                                             |
| `item_receipts:read`      | `item_receipts`                                                        |
| `spend_programs:read`     | `spend_programs`                                                       |

Tables that need one of these optional scopes are not selected by default when you link the source.

<CalloutBox icon="IconWarning" title="Scopes are fixed at app creation" type="caution">

Ramp locks scopes when the developer app is created. You can't add scopes later – make sure you grant the scopes for every table you want to sync before creating the app.

</CalloutBox>

4. Enable **client credentials** authentication on the app.
5. Copy the **Client ID** (starts with `ramp_id_...`) and **Client secret** (starts with `ramp_sec_...`) – you'll need both when linking the source in PostHog.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync modes

The `transactions`, `transfers`, `statements`, and `receipts` tables support incremental syncing. All other tables use full refresh.

| Table                      | Sync method  | Notes                                                                           |
| -------------------------- | ------------ | ------------------------------------------------------------------------------- |
| `transactions`             | Incremental  | Uses `user_transaction_time` as the cursor                                      |
| `reimbursements`           | Full refresh |                                                                                 |
| `users`                    | Full refresh |                                                                                 |
| `cards`                    | Full refresh |                                                                                 |
| `departments`              | Full refresh |                                                                                 |
| `vendors`                  | Full refresh |                                                                                 |
| `vendor_contacts`          | Full refresh |                                                                                 |
| `merchants`                | Full refresh |                                                                                 |
| `bills`                    | Full refresh |                                                                                 |
| `bill_drafts`              | Full refresh |                                                                                 |
| `accounting_accounts`      | Full refresh |                                                                                 |
| `billing_statements`       | Full refresh |                                                                                 |
| `locations`                | Full refresh |                                                                                 |
| `entities`                 | Full refresh |                                                                                 |
| `transfers`                | Incremental  | Uses `created_at` as the cursor; re-reads last 7 days to capture status changes |
| `statements`               | Incremental  | Uses `end_date` as the cursor                                                   |
| `cashbacks`                | Full refresh |                                                                                 |
| `accounting_fields`        | Full refresh |                                                                                 |
| `accounting_field_options` | Full refresh |                                                                                 |
| `receipts`                 | Incremental  | Uses `created_at` as the cursor                                                 |
| `item_receipts`            | Full refresh |                                                                                 |
| `spend_programs`           | Full refresh |                                                                                 |

**Incremental** syncs only fetch new records from the cursor field's last synced value. **Full refresh** syncs reload all data on each run. The `transfers` table automatically re-reads the last 7 days on each incremental sync to capture status changes as transfers settle.

<CalloutBox icon="IconInfo" title="Incremental syncs don't capture status changes" type="fyi">

Ramp's API doesn't support an `updated_after` filter on transactions. This means incremental syncs capture new transactions but miss late state changes on existing ones (e.g., a transaction moving from pending to cleared). If tracking transaction status changes matters to you, run an occasional full refresh sync on the transactions table.

</CalloutBox>

## Available tables

| Table                      | Description                                                                |
| -------------------------- | -------------------------------------------------------------------------- |
| `transactions`             | Corporate card transactions and spend data                                 |
| `reimbursements`           | Employee reimbursement requests and payouts                                |
| `users`                    | Ramp users in your organization                                            |
| `cards`                    | Corporate cards issued to employees                                        |
| `departments`              | Department structure within your organization                              |
| `vendors`                  | Vendors the business pays through Ramp bill pay or card spend              |
| `vendor_contacts`          | Contact people at each vendor                                              |
| `merchants`                | Card merchants that Ramp transactions are made with                        |
| `bills`                    | Accounts payable bills from vendors, paid through Ramp bill pay            |
| `bill_drafts`              | Draft accounts payable bills that are not submitted yet                    |
| `accounting_accounts`      | General ledger accounts from the connected accounting system               |
| `billing_statements`       | Billing statements with amount due and period date range                   |
| `locations`                | Business locations that spend and users can be assigned to                 |
| `entities`                 | Business entities (legal entities) for multi-entity Ramp businesses        |
| `transfers`                | Transfer payments between bank accounts and the Ramp balance               |
| `statements`               | Card statements for one statement period with balances and statement lines |
| `cashbacks`                | Cashback payments that Ramp paid out to the business                       |
| `accounting_fields`        | Custom accounting fields (coding dimensions) from the accounting system    |
| `accounting_field_options` | Allowed values of each custom accounting field                             |
| `receipts`                 | Receipts uploaded for card transactions or reimbursements                  |
| `item_receipts`            | Item receipts that record goods received against a purchase order          |
| `spend_programs`           | Templates that set the limits and restrictions for a type of spend         |
