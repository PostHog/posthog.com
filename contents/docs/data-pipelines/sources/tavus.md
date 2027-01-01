---
title: Linking Tavus as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Tavus
---

The Tavus connector syncs your AI video generation and conversational AI data into PostHog, including videos, faces, PALs, conversations, memory stores, transcriptions, canvas interactions, deployments, objectives, documents, skills, tools, and voices.

## Adding a data source

1. Go to the [Data pipeline page](https://app.posthog.com/data-management/sources) and select the **Sources** tab.
2. Click **+ New source** and select Tavus by clicking the **Link** button.
3. Enter your **API key**. See [Getting your API key](#getting-your-api-key) below.
4. Click **Next**.
5. Select the tables you want to import, set the sync method and frequency, then click **Import**.

The data warehouse then starts syncing your Tavus data. You can see details and progress in the [data pipeline sources tab](https://app.posthog.com/data-management/sources).

## Getting your API key

To connect Tavus to PostHog, you need a Tavus API key:

1. Log in to your Tavus account at [platform.tavus.io](https://platform.tavus.io).
2. Navigate to the [API Keys page](https://platform.tavus.io/api-keys).
3. Create a new API key or copy an existing one.
4. Paste the key into PostHog when linking the source.

The API key provides read access to all your Tavus data, including videos, faces, PALs, conversations, memory stores, transcriptions, canvas interactions, deployments, objectives, documents, skills, tools, and voices.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Sync modes

All Tavus tables use full refresh sync. Tavus's API doesn't support incremental filtering, so each sync fetches all records.

| Table                 | Sync method  |
| --------------------- | ------------ |
| `videos`              | Full refresh |
| `replicas`            | Full refresh |
| `personas`            | Full refresh |
| `conversations`       | Full refresh |
| `memory_stores`       | Full refresh |
| `faces`               | Full refresh |
| `pals`                | Full refresh |
| `transcriptions`      | Full refresh |
| `canvas_interactions` | Full refresh |
| `deployments`         | Full refresh |
| `objectives`          | Full refresh |
| `documents`           | Full refresh |
| `skills`              | Full refresh |
| `pal_skills`          | Full refresh |
| `tools`               | Full refresh |
| `pal_tools`           | Full refresh |
| `voices`              | Full refresh |

## Available tables

| Table                 | Description                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| `videos`              | Generated talking-head videos produced from a script and a face                                          |
| `replicas`            | Trained digital likenesses used to generate personalized videos (legacy name for faces)                  |
| `personas`            | Conversational configurations for CVI agents (legacy name for PALs)                                      |
| `conversations`       | Real-time Conversational Video Interface (CVI) sessions                                                  |
| `memory_stores`       | Persistent memory that one PAL keeps for one participant across conversations                            |
| `faces`               | Trained digital likenesses used in conversations and videos (current name for replicas)                  |
| `pals`                | Agent configurations (system prompt, layers, default face) for conversations (current name for personas) |
| `transcriptions`      | Speech-to-text jobs for video files                                                                      |
| `canvas_interactions` | Magic Canvas interactions recorded in conversations (submit, skip, dismiss actions on cards)             |
| `deployments`         | Managed deployments (widget, embed, or landing page) that serve conversations with a PAL                 |
| `objectives`          | Goals a PAL works toward during conversations, with the variables it collects                            |
| `documents`           | Knowledge base documents (files or websites) that PALs can reference during conversations                |
| `skills`              | Pre-built capabilities authored by Tavus that can be attached to a PAL                                   |
| `pal_skills`          | Skills attached to specific PALs, with their configuration                                               |
| `tools`               | Functions a PAL can call during or after a conversation, including the built-in system tools             |
| `pal_tools`           | Standalone tools attached to specific PALs (inline and system tools are not included)                    |
| `voices`              | Voices created by the account or from the Tavus catalog, used by PALs and faces                          |
