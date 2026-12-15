---
title: Linking babelforce as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Babelforce
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The babelforce connector syncs your contact center data – call reporting, agents, agent groups, queues, service numbers, recordings, SMS messages, conversations, phonebook entries, and conference calls – into PostHog.

## Prerequisites

You need a babelforce account with a user that has manager rights, so you can create API credentials in the manager app.

## Adding a data source

<SourceSetupIntro />

To connect babelforce, you need:

- **Environment (subdomain)**: the subdomain your babelforce account is served from. This is usually `services`, unless you are on a dedicated environment with a custom subdomain (check the URL you use to open the manager app).
- **Access ID** and **Access token**: an API credential pair created in your babelforce manager app. See babelforce's [authentication guide](https://help.babelforce.com/hc/en-us/articles/6418329977108-Authentication-Best-Practice) for how to create one.

## Sync modes

<SyncModes />

The `calls`, `inbound_call_reports`, `outbound_call_reports`, `dialer_call_reports`, and `audit_logs` tables support incremental syncs using the `dateCreated` timestamp of each call or audit log entry. The remaining tables, including `phonebook` and `conferences`, use full refresh.

Call timing figures can change until a call and its wrap-up end, so the three call report tables default to a 2-hour incremental lookback. Each incremental merge sync re-reads rows created in the last 2 hours. You can change the lookback per table.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

If the connection fails with an authentication error, check that the environment subdomain matches your account and that the access ID and access token belong to a user with manager rights.

<TroubleshootingLink />
