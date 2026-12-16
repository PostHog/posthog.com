---
title: Linking Jira as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Jira
---

Enter your Atlassian Jira credentials to pull your Jira data into the PostHog data warehouse. The token authenticates as your Atlassian account, so the data we can sync is limited to the projects and issues that account can see.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Jira.
3. You need three things from Atlassian:
   - **Subdomain** – the `your-domain` portion of your Jira URL (from `your-domain.atlassian.net`).
   - **Email** – the email address of the Atlassian account the token belongs to.
   - **API token** – create one at [id.atlassian.com/manage-profile/security/api-tokens](https://id.atlassian.com/manage-profile/security/api-tokens).
4. Back in PostHog, enter the credentials and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Jira data in PostHog.

## Available tables

| Table               | Description                                                          | Sync method  |
| ------------------- | -------------------------------------------------------------------- | ------------ |
| `issues`            | Issues across the projects your account can access                   | Incremental  |
| `projects`          | Projects in your Jira instance                                       | Full refresh |
| `users`             | Users in your Jira instance                                          | Full refresh |
| `fields`            | Field definitions, including custom fields                           | Full refresh |
| `issue_types`       | Issue type definitions                                               | Full refresh |
| `statuses`          | Workflow status definitions                                          | Full refresh |
| `status_categories` | Status categories that group statuses as To Do, In Progress, or Done | Full refresh |
| `priorities`        | Priority definitions                                                 | Full refresh |
| `issue_link_types`  | Types of link between two issues, such as Blocks or Duplicate        | Full refresh |
| `resolutions`       | Resolution definitions                                               | Full refresh |
| `dashboards`        | Dashboards                                                           | Full refresh |
| `filters`           | Saved filters                                                        | Full refresh |
| `worklogs`          | Time logged against issues by users                                  | Incremental  |
| `boards`            | Jira Software boards (scrum or kanban)                               | Full refresh |
| `sprints`           | Jira Software sprints (time-boxed iterations on scrum boards)        | Full refresh |
| `epics`             | Jira Software epics, one row per epic                                | Full refresh |
| `sprint_issues`     | Membership of an issue in a sprint, one row per sprint–issue pair    | Full refresh |
| `issue_changelogs`  | Changes to issues, with the field transitions each change made       | Incremental  |
| `issue_comments`    | Comments on issues                                                   | Incremental  |
| `groups`            | User groups in your Jira instance                                    | Full refresh |
| `group_members`     | Membership of a user in a group, one row per user–group pair         | Full refresh |
| `versions`          | Project versions (releases)                                          | Full refresh |
| `components`        | Project components (subsections of a project)                        | Full refresh |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

## Sync limitations

The `issues`, `worklogs`, `issue_changelogs`, and `issue_comments` tables support incremental syncing using Jira's server-side `updated` timestamp filter. Worklogs sync through the instance-wide `/worklog/updated` feed rather than per-issue requests, so they scale to large instances. Deleted worklogs are not removed automatically – they remain in the table until you run a full resync.

The `issue_changelogs` table reads changelogs in bulk for the issues that changed since the last sync, so it does not send one request per issue. The `issue_comments` table reads comments from the same issue search, and sends a separate request only for an issue with more comments than the search returns.

The `sprints` table fans out over boards. Kanban boards are skipped because they don't have sprints. Each sprint is deduplicated by ID, with `originBoardId` identifying the board that owns it.

The `epics` table also fans out over boards. Boards that don't support epics are skipped. An epic can show on more than one board, so each epic is deduplicated by ID.

The `versions` and `components` tables fan out over projects, one request per project.

The `issue_link_types` table holds the link types only. The links between issues stay in the `issuelinks` field of the `issues` table. If issue linking is turned off for your site, `issue_link_types` syncs as an empty table.

The `sprint_issues` table reads the Sprint field on each issue rather than the deprecated agile issue listing. Sites without Jira Software (no Sprint field) sync an empty `sprint_issues` table.

Per-issue streams such as votes, watchers, remote links, and transitions are not synced, as each requires a separate request per issue and does not scale well on large instances.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
