---
title: Linking Harness as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Harness
---

The Harness connector syncs your CI/CD pipeline data – pipelines, executions, services, environments, infrastructures, user groups, execution metadata, and account details – into the PostHog data warehouse, so you can analyze your deployment activity alongside your product data.

## Prerequisites

You need a [Harness](https://harness.io/) account with API access. Each connection imports project data from one account, organization, and project scope. The `organizations`, `projects`, and `license_usage` tables read your whole account.

To create an API key token:

1. In Harness, go to **My Profile** > **My API Keys**.
2. Create an API key and add a token.
3. Grant the token view permission for pipelines, executions, services, environments, infrastructures, user groups, and approvals in your project.
4. If you sync the `organizations`, `projects`, or `license_usage` tables, also grant the token view permission for organizations, projects, and license usage in your account. Project-level permissions don't give access to these tables. Without account-level permission, the sync fails with a permission error.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Harness.
3. Enter your connection details:
   - **API key token** – the token you created in Harness.
   - **Account ID** – your Harness account ID.
   - **Organization ID** – the organization containing your project (defaults to `default`).
   - **Project ID** – the Harness project to import from.
   - **Region** – select the host that matches your Harness account URL. Supported hosts are `app.harness.io`, `app3.harness.io`, `accounts.harness.io`, and `accounts.eu.harness.io`. Self-managed hosts aren't supported.
4. Click **Next**.
5. Select the tables you want to sync, set the sync frequency, then click **Import**. The `license_usage` table is not selected by default. Select it if you want to sync it.

Once the syncs are complete, you can start using Harness data in PostHog.

## Available tables

| Table                   | Description                                                                                                                   | Sync method  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `pipelines`             | Pipeline summaries in the selected Harness project                                                                            | Full refresh |
| `executions`            | Pipeline executions, including status, timing, and stage counts                                                               | Full refresh |
| `services`              | Services configured for deployment in the selected Harness project                                                            | Full refresh |
| `environments`          | Deployment environments in the selected Harness project                                                                       | Full refresh |
| `infrastructures`       | Infrastructure definitions for each environment in the selected Harness project                                               | Full refresh |
| `user_groups`           | User groups in the selected Harness project                                                                                   | Full refresh |
| `approval_instances`    | Approval steps of each pipeline execution in the selected Harness project                                                     | Full refresh |
| `execution_notes`       | Notes on pipeline executions in the selected Harness project (executions without notes have no row)                           | Full refresh |
| `execution_annotations` | Annotations on pipeline executions in the selected Harness project                                                            | Full refresh |
| `organizations`         | Organizations in the Harness account                                                                                          | Full refresh |
| `projects`              | Projects in the Harness account that the API key's user is a member of                                                        | Full refresh |
| `license_usage`         | Current Continuous Delivery license usage of the Harness account, with one row for each license type. Not selected by default | Full refresh |

**Full refresh** tables reload all data on each sync.

## Sync limitations

All Harness tables use full refresh only. Execution queue-time filters could miss later status changes on older executions, so incremental sync isn't supported.

The `approval_instances`, `execution_notes`, and `execution_annotations` tables make one API request for each pipeline execution. The `infrastructures` table makes one API request for each environment. The `license_usage` table makes one API request for each license type.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
