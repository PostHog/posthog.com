---
title: Linking WorkOS as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: WorkOS
---

Enter your WorkOS API key to sync your WorkOS data into the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to WorkOS.
3. Find your API key in the [WorkOS Dashboard](https://dashboard.workos.com/) under **API Keys**. The key starts with `sk_`.
4. Back in PostHog, paste the key in the `API key` field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using WorkOS data in PostHog.

## Available tables

| Table                      | Description                                                   | Sync method  |
| -------------------------- | ------------------------------------------------------------- | ------------ |
| `organizations`            | Organizations in your WorkOS account                          | Full refresh |
| `users`                    | Users managed via WorkOS User Management                      | Full refresh or incremental |
| `connections`              | SSO connections                                               | Full refresh |
| `directories`              | Directory Sync directories                                    | Full refresh |
| `directory_users`          | Users synced from connected directories                       | Full refresh |
| `directory_groups`         | Groups synced from connected directories                      | Full refresh |
| `invitations`              | Invitations to join organizations through AuthKit             | Full refresh |
| `organization_groups`      | Groups of organization memberships within organizations       | Full refresh |
| `organization_memberships` | User memberships in organizations, including roles and status | Full refresh |
| `roles`                    | Role definitions with permissions for the WorkOS environment  | Full refresh |
| `waitlist_entries`         | Email addresses on AuthKit waitlists with approval states     | Full refresh |
| `events`                   | Events recording activity in WorkOS and connected providers   | Incremental  |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

The `users` table uses full refresh by default. If you select incremental sync, PostHog uses the `created_at` field and syncs only the users that were created since the last sync. Incremental sync does not get changes to existing users.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
