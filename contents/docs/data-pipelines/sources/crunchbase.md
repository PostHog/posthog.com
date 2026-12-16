---
title: Linking Crunchbase as a source
sidebar: Docs
showTitle: true
availability:
  free: full
  selfServe: full
  enterprise: full
sourceId: Crunchbase
---

The Crunchbase connector syncs company, funding, and investment data from Crunchbase into PostHog, including organizations, people, funding rounds, acquisitions, investments, IPOs, funds, jobs, degrees, ownerships, press references, categories, category groups, locations, addresses, principals, events, and event appearances.

<CalloutBox icon="IconWarning" title="Crunchbase Enterprise or Applications license required" type="caution">

The Crunchbase Search API requires a **paid Enterprise or Applications license** from Crunchbase. A Basic-plan API key returns a 403 error and is rejected at connection time. Check the [Crunchbase pricing page](https://about.crunchbase.com/products/) for details on eligible plans.

</CalloutBox>

## Requirements

Before you begin, you need:

- A Crunchbase account with an **Enterprise** or **Applications** license
- A Crunchbase API user key (found in your [Crunchbase account integrations](https://www.crunchbase.com/account/integrations/crunchbase-api))

## Adding a data source

1. Go to the [Data pipeline page](https://app.posthog.com/data-management/sources) and the **Sources** tab in PostHog.
2. Click **+ New source** and select Crunchbase.
3. Enter your Crunchbase **User key**.
4. _Optional:_ Add a prefix to your table names.
5. Click **Next**.

The data warehouse then starts syncing your Crunchbase data. You can see details and progress in the [data pipeline sources tab](https://app.posthog.com/data-management/sources).

## Available tables

| Table               | Description                                                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `organizations`     | Company data including description, website, founding date, categories, location, total funding, employee count, and operating status                                                                            |
| `people`            | Individual profiles with first and last names                                                                                                                                                                    |
| `funding_rounds`    | Funding round details including announcement date, investment type, money raised, funded organization, and investor count                                                                                        |
| `acquisitions`      | Acquisition events with announcement date, acquirer, acquiree, and price                                                                                                                                         |
| `investments`       | Individual investment records with announcement date, investor, funding round, and amount invested                                                                                                               |
| `ipos`              | IPO events including public date, stock symbol, money raised, and valuation                                                                                                                                      |
| `funds`             | Investment fund details with announcement date, money raised, and fund name                                                                                                                                      |
| `jobs`              | Job records that link a person to an organization, with title, job type, current status, start and end dates, and description                                                                                    |
| `degrees`           | Education records that link a person to a school, with degree type, subject, and start and completion dates                                                                                                      |
| `ownerships`        | Ownership relationships between an owner and an owned organization, with ownership type and rank                                                                                                                 |
| `press_references`  | Press articles with title, URL, author, publisher, posted date, language, and the entities they mention                                                                                                          |
| `categories`        | Industry categories with name, category groups, and NAICS code                                                                                                                                                   |
| `category_groups`   | Groups of related categories with name and member categories                                                                                                                                                     |
| `locations`         | Locations with name, permalink, location type, country code, region code, and parent locations                                                                                                                   |
| `addresses`         | Street addresses, such as an organization's headquarters, with name, street lines, postal code, region code, country code, location, and headquartered organization                                              |
| `principals`        | Organizations and people merged into one table, so investor references on investments and funding rounds resolve against one table. Includes type, facets, name, description, website, location, and job details |
| `events`            | Events such as conferences, meetups, and hackathons, with name, description, event type, start and end dates, venue, location, organizers, and categories                                                        |
| `event_appearances` | Participation of an organization or a person in an event, with appearance type (exhibitor, speaker, sponsor, organizer, or contestant), event, participant, event start date, and event location                 |

All tables use `uuid` as the primary key.

## Sync behavior

All Crunchbase tables support **incremental syncing** on the `updated_at` field. During incremental syncs, PostHog queries Crunchbase for records where `updated_at` is greater than or equal to the last synced value, so only new and modified records are fetched.

Data is partitioned by the `created_at` field using monthly partitions.

## Configuration

<SourceParameters />

## Supported tables

<SourceTables />

## Troubleshooting

### 403 Forbidden error at connection time

The Crunchbase Search API requires an Enterprise or Applications license. If you're using a Basic-plan API key, Crunchbase returns a 403 error and PostHog rejects the key at connection time. Upgrade your Crunchbase plan to a tier that includes Search API access.

### 401 Unauthorized error

Your API user key is invalid or has been revoked. Generate a new key from your [Crunchbase account integrations](https://www.crunchbase.com/account/integrations/crunchbase-api) and update the source configuration in PostHog.
