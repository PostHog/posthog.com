---
title: Linking Confluence as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Confluence
---

The Confluence connector pulls your Atlassian Confluence Cloud content — spaces, pages, blog posts, attachments, and more — into the PostHog data warehouse. Only Confluence Cloud sites (`your-domain.atlassian.net`) are supported.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Confluence.
3. You need your Confluence Cloud subdomain, account email, and an API token. Create an API token from your [Atlassian account settings](https://id.atlassian.com/manage-profile/security/api-tokens). For the **Subdomain**, you can paste the full URL from your browser (e.g., `https://acme.atlassian.net/wiki/home`), the host (`acme.atlassian.net`), or just the subdomain (`acme`). Use the **Email** address tied to the Atlassian account that owns the token.
4. Back in PostHog, enter the `Subdomain`, `Email`, and `API token`, then click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Confluence data in PostHog.

## Available tables

| Table                  | Description                                           | Sync method  |
| ---------------------- | ----------------------------------------------------- | ------------ |
| `spaces`               | Confluence spaces                                     | Full refresh |
| `pages`                | Pages across your site                                | Full refresh |
| `blogposts`            | Blog posts                                            | Full refresh |
| `attachments`          | Attachments                                           | Full refresh |
| `tasks`                | Tasks                                                 | Full refresh |
| `labels`               | Labels                                                | Full refresh |
| `footer_comments`      | Footer comments                                       | Full refresh |
| `inline_comments`      | Inline comments                                       | Full refresh |
| `page_permissions`     | Direct read and update restrictions on each page      | Full refresh |
| `blogpost_permissions` | Direct read and update restrictions on each blog post | Full refresh |
| `page_versions`        | Edit history of each page                             | Full refresh |
| `blogpost_versions`    | Edit history of each blog post                        | Full refresh |
| `groups`               | User groups on your site                              | Full refresh |
| `group_members`        | Members of each user group                            | Full refresh |
| `page_views`           | Total views of each page                              | Full refresh |
| `page_viewers`         | Distinct viewers of each page                         | Full refresh |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

## Sync limitations

All Confluence tables are full refresh only. The Confluence Cloud REST API list endpoints do not expose a server-side timestamp filter, so each sync reloads the full collection. Most tables use the v2 API. The `groups`, `group_members`, `page_views`, and `page_viewers` tables use the v1 API, because the v2 API does not have group or analytics endpoints.

The `page_permissions`, `blogpost_permissions`, `page_versions`, `blogpost_versions`, `group_members`, `page_views`, and `page_viewers` tables are off by default. Each sync makes one or more requests for every page, blog post, or group, so these tables can take a long time to sync on a large site. Enable them when you need this data.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
