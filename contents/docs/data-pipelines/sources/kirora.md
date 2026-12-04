---
title: Linking Kirora as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Kirora
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Kirora connector syncs your contacts, events, messages, campaigns, journeys, templates, forms, and sending setup into the PostHog Data warehouse, so you can analyze them alongside your product data. The Kirora source is currently in beta.

## Prerequisites

You need a Kirora API key. Kirora connects with an API key only – there's no OAuth.

Create an integration key in the Kirora dashboard under **Developer** > **API keys**. The key starts with `kirora_`.

Give the key the `read` scope for each table you want to sync, for example `contacts:read`, `events:read`, and `messages:read`. PostHog only reads data, so read scopes are enough. If the key has an IP allowlist, add the PostHog IP addresses to it.

Each table needs the following scopes:

| Table                | Required scope                   |
| -------------------- | -------------------------------- |
| `contacts`           | `contacts:read`                  |
| `events`             | `events:read`                    |
| `event_catalog`      | `events:read`                    |
| `messages`           | `messages:read`                  |
| `campaigns`          | `campaigns:read`                 |
| `archived_campaigns` | `campaigns:read`                 |
| `journeys`           | `journeys:read`                  |
| `lists`              | `lists:read`                     |
| `segments`           | `segments:read`                  |
| `topics`             | `topics:read`                    |
| `tags`               | `tags:read`                      |
| `attributes`         | `attributes:read`                |
| `templates`          | `templates:read`                 |
| `shared_blocks`      | `templates:read`                 |
| `assets`             | `templates:read`                 |
| `forms`              | `forms:read`                     |
| `archived_forms`     | `forms:read`                     |
| `form_submissions`   | `forms:read` and `contacts:read` |
| `email_suppressions` | `suppressions:read`              |
| `sms_suppressions`   | `suppressions:read`              |
| `sending_domains`    | `domains:read`                   |
| `senders`            | `domains:read`                   |
| `push_projects`      | `push:read`                      |
| `sms_senders`        | `sms:read`                       |
| `webhooks`           | `webhooks:read`                  |
| `webhook_deliveries` | `webhooks:read`                  |

## Adding a data source

<SourceSetupIntro />

When linking Kirora, you need:

- **API key** - your Kirora integration key, starting with `kirora_`.

PostHog validates the key against Kirora's `/v1/me` endpoint, which accepts any valid key regardless of its scopes. PostHog then checks the key's scopes in the table picker and shows which scope a table is missing, for example "Your API key needs the `contacts:read` scope."

## Sync modes

<SyncModes />

The following tables support incremental sync:

| Table                | Incremental field | Lookback                                                                               |
| -------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `events`             | `occurredAt`      | 1 day, to catch late-arriving events                                                   |
| `messages`           | `createdAt`       | 3 days, to pick up status changes (delivered, opened, clicked, bounced) after creation |
| `form_submissions`   | `createdAt`       | None                                                                                   |
| `email_suppressions` | `createdAt`       | None                                                                                   |
| `sms_suppressions`   | `createdAt`       | None                                                                                   |

All other tables are full refresh only.

**Note:** Incremental sync doesn't pick up message status changes older than the 3-day lookback. Run a full refresh of `messages` to capture them.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

### Notes on specific tables

- `campaigns` and `forms` list only active rows. `archived_campaigns` and `archived_forms` list only archived rows.
- `form_submissions` is fetched for each form in the `forms` table, so it only covers active forms. Each row carries `formId`, and the primary key is `formId` + `id`.
- `email_suppressions` and `sms_suppressions` come from the same Kirora suppressions list, filtered by channel.

## Troubleshooting

- **"Kirora didn't accept your API key"** - the key is revoked or expired. Create a new key in Kirora, then reconnect the source.
- **"Kirora refused your API key for this table"** - Kirora returned a 403 for the table. Add the table's `read` scope to the key, and if the key has an IP allowlist, add the PostHog IP addresses to it. Or turn the table off.
- **A table shows a missing scope in the table picker** - add that scope to the key, or leave the table off.

<TroubleshootingLink />
