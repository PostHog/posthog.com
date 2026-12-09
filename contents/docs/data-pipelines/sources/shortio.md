---
title: Linking Short.io as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Shortio
---

Enter your Short.io API key to sync your branded-link domains, links, tags, and click statistics to the PostHog data warehouse.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Short.io.
3. Create an API key under **Integrations & API** in your [Short.io dashboard](https://app.short.io/settings/integrations/api-key). Copy the secret key value.
4. Back in PostHog, enter the API key, then click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Short.io data in PostHog.

## Available tables

| Table                | Description                                                                       | Sync method  |
| -------------------- | --------------------------------------------------------------------------------- | ------------ |
| `domains`            | Branded short-link domains configured in your Short.io account                    | Full refresh |
| `links`              | Short links in a Short.io domain, including changes to existing links             | Full refresh |
| `tags`               | Tags used on a domain's links, with the number of links that carry each tag       | Full refresh |
| `link_clicks`        | Total click count for each link within the account's available history            | Full refresh |
| `last_clicks`        | Raw click events in the account's available history                               | Full refresh |
| `link_by_interval`   | Daily click counts per link in UTC within the account's available history         | Full refresh |
| `domain_by_interval` | Daily click counts per domain in UTC within the account's available history       | Full refresh |
| `domain_top`         | Top click dimension values (country, browser, referrer, UTM tags) for each domain | Full refresh |
| `link_top`           | Top click dimension values (country, browser, referrer, UTM tags) for each link   | Full refresh |

**Full refresh** tables reload all data on each sync.

## Sync limitations

- All tables sync via full refresh only. Incremental syncing is not supported.
- Click statistics include all the history that is available to your Short.io account.
- The `links` table does not include link passwords.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
