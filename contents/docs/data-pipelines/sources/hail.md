---
title: Linking Hail as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Hail
---

The Hail connector pulls the call, SMS, and email events of your Hail workspace into the PostHog data warehouse. Use it to analyze call and delivery outcomes next to your product events.

The Hail source is currently in beta.

## Adding a data source

1. Go to the [sources tab](https://app.posthog.com/data-management/sources) of the data pipeline section in PostHog.
2. Click **+ New source** and then click **Link** next to Hail.
3. Next, you need an API key from Hail. In the [Hail console](https://hail.so/console), create a key under **API keys**. Use a key with full access to the workspace so it can read events.
4. Back in PostHog, enter the key in the `API key` field and click **Next**.
5. Select the tables you want to sync, set the sync method and frequency, then click **Import**.

Once the syncs are complete, you can start using Hail data in PostHog.

## Available tables

| Table         | Description                                                                                               | Sync method                 |
| ------------- | --------------------------------------------------------------------------------------------------------- | --------------------------- |
| `hail_events` | One row per event on the Hail event stream – a status change or delivery outcome of a call, SMS, or email | Incremental or full refresh |

**Incremental** tables sync only new or updated records on each run. **Full refresh** tables reload all data on each sync.

The `hail_events` table has the following columns:

| Column        | Description                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| `id`          | Unique identifier for the event                                                                         |
| `source`      | The channel the event belongs to: `call`, `email`, or `sms`                                             |
| `call_id`     | The call the event belongs to. Set only when `source` is `call`                                         |
| `email_id`    | The email the event belongs to. Set only when `source` is `email`                                       |
| `sms_id`      | The message the event belongs to. Set only when `source` is `sms`                                       |
| `kind`        | Event kind within the source, such as `queued`, `delivered`, or `bounced`. The values differ per source |
| `occurred_at` | When the event occurred, as an ISO 8601 timestamp                                                       |
| `resource_id` | The call, email, or message of the event as `<source>:<uuid>`, such as `call:<uuid>`                    |

The table holds event metadata only. PostHog doesn't store Hail's `payload` field, which contains message content, phone numbers, and email addresses. See Hail's [events API reference](https://hail.so/docs/api/list_events_v1_events_get) for more on the event stream.

## Incremental syncs and late events

Incremental syncs use `occurred_at` and merge rows on `id`. Each incremental sync reads the last hour of events again, because Hail can store an event after later events are already in the stream. The merge on `id` removes the duplicates.

<CalloutBox icon="IconWarning" title="Events that arrive late" type="caution">

If an event reaches Hail more than an hour after it occurred, incremental syncs can miss it. Run a full refresh to pick up these events.

</CalloutBox>

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />
