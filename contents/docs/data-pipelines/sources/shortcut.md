---
title: Linking Shortcut as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Shortcut
---

The Shortcut connector syncs your Shortcut project management data – stories, epics, iterations, members, and more – into the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Shortcut.
3. Next, you need an API token from Shortcut. In your Shortcut account, go to **Settings** → **Account** → **API Tokens** (or visit your [API tokens settings](https://app.shortcut.com/settings/account/api-tokens) directly) and generate a token. The token grants access to the entire workspace it belongs to and becomes invalid if you are removed from that workspace.
4. Back in PostHog, enter the token in the `API token` field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Shortcut data in PostHog.

## Available tables

| Table                 | Description                                                                  | Sync method  |
| --------------------- | ---------------------------------------------------------------------------- | ------------ |
| `members`             | Members of your Shortcut workspace                                           | Full refresh |
| `groups`              | Groups (teams) in your workspace                                             | Full refresh |
| `projects`            | Projects                                                                     | Full refresh |
| `workflows`           | Workflows and their states                                                   | Full refresh |
| `epics`               | Epics                                                                        | Full refresh |
| `epic_comments`       | Discussion comments on epics, with nested replies                            | Full refresh |
| `epic_health_history` | Health status updates on epics                                               | Full refresh |
| `epic_workflow`       | The workspace workflow that defines the available epic states                | Full refresh |
| `iterations`          | Iterations                                                                   | Full refresh |
| `labels`              | Labels                                                                       | Full refresh |
| `categories`          | Categories                                                                   | Full refresh |
| `objectives`          | Objectives                                                                   | Full refresh |
| `key_results`         | Key results of objectives                                                    | Full refresh |
| `custom_fields`       | Custom field definitions                                                     | Full refresh |
| `files`               | Uploaded files                                                               | Full refresh |
| `linked_files`        | Linked files                                                                 | Full refresh |
| `repositories`        | Connected version control repositories                                       | Full refresh |
| `entity_templates`    | Story entity templates                                                       | Full refresh |
| `documents`           | Documents readable by the API token's user, with titles and application URLs | Full refresh |
| `story_history`       | Changes to stories, including workflow state transitions                     | Full refresh |
| `story_comments`      | Comments on stories                                                          | Full refresh |
| `stories`             | Stories (work items)                                                         | Incremental  |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

## Sync limitations

Only the `stories` table supports incremental sync (via the `created_at` or `updated_at` cursor). All other tables sync as a full refresh because their Shortcut endpoints have no server-side timestamp filter.

Most full refresh tables come from a single request that returns the full collection. The child tables below need one request for each parent row instead:

-   `story_history` and `story_comments` make one request for each row in `stories`. PostHog skips stories that have no comments.
-   `epic_comments` and `epic_health_history` make one request for each row in `epics`.
-   `key_results` makes one request for each key result that a row in `objectives` lists. PostHog ignores key results that were deleted.

In a large workspace, these child tables take longer to sync and use more of your Shortcut API rate limit.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
