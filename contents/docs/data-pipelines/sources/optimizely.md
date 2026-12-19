---
title: Linking Optimizely as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Optimizely
---

The Optimizely connector syncs your experimentation configuration data – projects, experiments, audiences, events, pages, campaigns, environments, features, exclusion groups, and change history – into PostHog.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Optimizely.
3. You need a personal access token from Optimizely. In your Optimizely account, go to **Account Settings** > **API Access** and generate a personal access token. Tokens are non-expiring. See the [Optimizely personal access token docs](https://docs.developers.optimizely.com/web-experimentation/docs/personal-access-tokens) for details.
4. Back in PostHog, paste the token into the **Personal access token** field and click **Next**.
5. Select the tables you want to sync, set the sync frequency, then click **Import**.

Project-scoped tables (experiments, audiences, events, pages, campaigns, environments, features, groups, changes) sync data across all projects the token can access. If a project doesn't support a particular feature surface (for example, campaigns on a non-Web project), that project is skipped automatically.

## Available tables

| Table         | Description                             | Sync method  |
| ------------- | --------------------------------------- | ------------ |
| `projects`    | Top-level Optimizely projects           | Full refresh |
| `experiments` | A/B tests and experiment configurations | Full refresh |
| `audiences`   | Audience targeting definitions          | Full refresh |
| `events`      | Custom conversion event definitions     | Full refresh |
| `pages`       | Page definitions for web experiments    | Full refresh |
| `campaigns`   | Web campaign configurations             | Full refresh |
| `environments` | Deployment environments, such as production or development | Full refresh |
| `features`    | Feature flag definitions, with their variables and rollout configuration in each environment | Full refresh |
| `groups`      | Mutually exclusive experiment groups (exclusion groups) | Full refresh |
| `changes`     | Change history: who changed which entity, when, and from where | Incremental on `created` or full refresh |

The `changes` table supports **incremental** sync on the `created` field. On each incremental sync, PostHog only requests changes created since the last synced value. All other tables use **full refresh** sync, because they are low-volume configuration entities. Raw event-level data is only available through Optimizely's separate S3 Enriched Events Export and isn't covered by this connector.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
