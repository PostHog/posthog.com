---
title: Linking Expo (EAS) as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Expo
---

import SourceSetupIntro from "../_snippets/source-setup-intro.mdx"
import SyncModes from "../_snippets/sync-modes.mdx"
import TroubleshootingLink from "../_snippets/dw-troubleshooting-link.mdx"

The Expo connector syncs EAS builds, store submissions, updates, and workflow runs for one project into the PostHog data warehouse, so you can track build duration, queue time, and failure reasons alongside your product data. Projects that use Expo Observe can also sync error reports and update download statistics.

## Prerequisites

An Expo account with access to the project you want to sync, and a personal, robot, or single sign-on (SSO) user access token. A robot user's token is the better choice for a shared integration.

The `observe_errors` and `observe_update_downloads` tables need [Expo Observe](https://docs.expo.dev/eas/observe/), a paid add-on that uses the `expo-observe` library in your app. These tables are off by default. Turn them on during table selection only if your plan includes Observe.

## Adding a data source

<SourceSetupIntro />

Create an access token at [expo.dev under Access tokens](https://expo.dev/settings/access-tokens) while signed in with your personal or SSO user account. You can also use a robot user's token.

You'll be asked for:

- **Access token**: a personal, robot, or SSO user access token.
- **Project ID**: run `eas project:info` to see it, or copy it from the project page on expo.dev.

One source syncs one project, so add a source per project you want to track.

## Sync modes

<SyncModes />

The `builds` and `submissions` tables are full refresh. EAS pages these collections by offset and offers no date filter, so each sync replaces the contents of the table. The `updates` and `workflow_runs` tables are full refresh for the same reason: they have no date filter.

The `observe_update_downloads` table is also full refresh. Its rows are download totals for each update over the Observe retention window, so the values change on every sync.

The `observe_errors` table supports incremental sync on the `timestamp` field. Apps store errors on the device and send them later, so an error can arrive days after its timestamp. Each incremental sync reads the last three days again and merges on `id`, so it does not add duplicates. Expo filters only on the device timestamp, so an incremental sync misses an error that arrives more than three days late. Run a full refresh to get these errors.

Expo Observe keeps data for 90 days. The first sync and each full refresh of the Observe tables read only the last 90 days.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- If the connection fails with an authorization error, the access token is wrong or has been revoked. Create a new one at expo.dev under Access tokens, then reconnect the source.
- If the connection reports that the project cannot be read, check the project ID and that the token belongs to the account that owns the project.
- If an Observe table fails with an error that says the plan does not include Expo Observe, upgrade the Expo plan or turn off the `observe_errors` and `observe_update_downloads` tables.

<TroubleshootingLink />
