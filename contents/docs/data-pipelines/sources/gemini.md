---
title: Linking Google Gemini as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Gemini
---

import SourceSetupIntro from "../\_snippets/source-setup-intro.mdx"
import SyncModes from "../\_snippets/sync-modes.mdx"
import TroubleshootingLink from "../\_snippets/dw-troubleshooting-link.mdx"

The Google Gemini connector syncs models, files, context caches (cached contents), batch jobs, file search stores, and their documents from the Google Cloud project behind your Gemini API key into the PostHog Data warehouse.

The Google Gemini source is in beta.

## Prerequisites

You need a Gemini API key. If the key has API restrictions, it must allow the Generative Language API.

**Note:** The Gemini API doesn't report usage or costs. That data is in Google Cloud billing.

## Adding a data source

<SourceSetupIntro />

When linking Google Gemini, you'll need:

- **API key** – create one on the [API keys](https://aistudio.google.com/app/apikey) page of Google AI Studio. The key starts with `AIza`.

## Sync modes

<SyncModes />

All tables use full refresh sync because none of the Gemini API list methods support server-side time filtering.

The `batches` table doesn't include inline batch requests and responses, such as prompts and generations. Only file-based input and output references are kept.

The `documents` table includes a `file_search_store` column that identifies the parent file search store. Its primary key is `file_search_store` and `name`.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

- **400 Bad Request or 401 Unauthorized** – Google didn't accept your Gemini API key, for example because the key was deleted or is unknown. Create a new key in Google AI Studio, then reconnect the source.
- **403 Forbidden** – your API key can't call the Generative Language API. Allow that API in the key's restrictions in Google Cloud, then reconnect the source.

<TroubleshootingLink />
