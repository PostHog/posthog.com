---
title: Data
sidebar: Handbook
showTitle: true
---

## Where the team works

We work from [Customer Analytics](/docs/customer-analytics/start-here) in PostHog's own project: accounts, their properties, notes, and tasks. [Operations and processes](/handbook/scaled-customer-success/operations-and-processes) covers how we use it.

## The model behind the queue

The queue reads from <PrivateLink url="https://us.posthog.com/project/2/sql?open_view=01a08188-1e74-0000-cf2e-eaf49c7da9e1">`onboarding_accounts_v8`</PrivateLink>, a saved view in the project's SQL editor with one row per organization (`org_id`). It holds every organization that has been billed at least once, plus those forecast to pay $500 or more a month and any that already have an onboarding stage. The onboarding account properties, such as **Onboarding Priority** and **Onboarding Eligibility**, read their values from it.

It rebuilds every 15 minutes. The tables underneath sync on their own schedule, and invoices sync every 6 hours and a sync takes a while, so billing columns can be 6 hours or more behind.

| Group | Example columns |
|-------|-----------------|
| Queue | `onboarding_eligibility`, `os_priority`, `priority_reason` |
| Billing | `forecasted_mrr`, `last_bill_mrr`, `next_bill_at` |
| Ownership | `csm`, `account_executive`, `tam`, `onboarding_specialist`, `has_owner` |
| Usage | `active_users_30d`, `events_this_bill_period`, `product_usage_30d` |
| What onboarding did | `onboarding_outbound`, `onboarding_replied`, `onboarding_engagement` |
| Contacts | `admin_emails_csv`, `power_users_csv`, `onboarding_recipients_csv` |

Look for `Growth` in `has_owner` to see whether an account has a Growth TAM. It can appear alongside other roles. An account with a Growth TAM isn't eligible for onboarding.

### Other views

| View | What it holds |
|------|---------------|
| `onboarding_signals` | One row per organization: usage, usage spikes, billing limits, support tickets, and the emails our team sent. `onboarding_accounts_v8` is built on it. |
| `onboarding_meetings_detail` | One row per non-recurring calendar meeting matched to an account: who organized it, who was invited, and whether it was held |
| `onboarding_workflow_runs` | One row per run of the `Onboarding::` workflows it tracks, over about the last 90 days: its state, the exit it took and why, and the emails it sent |
| `onboarding_team_members` | The team's email addresses, which the other views use to pick out our emails and meetings |

## Data architecture overview

The views above are built mainly on these sources:

**Billing Postgres**
<PrivateLink url="https://billing.posthog.com/admin/"><em>admin panel view</em></PrivateLink>
- Customer account, subscription, and invoice type data
- Usage reports and consumption metrics
- Revenue amortization calculations
- Billing forecast / spike calculations

**Production Postgres**
<PrivateLink url="https://us.posthog.com/admin/"><em>admin panel view (US)</em></PrivateLink>

- Organizations and projects configuration
- User accounts and permissions
- Product settings and feature flags
- Customer Analytics accounts, property values, relationships, and meetings

**Production ClickHouse**
- Event and person data for all teams (projects)
- Person to distinct_id mappings

**PostHog's own project warehouse**
- Copies of the billing and production Postgres tables, queryable in the project's SQL editor

### Query capabilities

- **The SQL editor in PostHog's own project** reads the billing copies for every organization and the production copies for US, with EU in `eu_postgres_*` tables, so you can query billing and usage volumes across customers and join them with the views above. Its `events` table only holds PostHog's own events.
- **A customer's own events** (library usage, event volume by project, implementation checks) are in the usage dashboard below, which reads them from production ClickHouse.
- **Metabase** queries production databases directly but cannot combine Postgres and warehouse data in a single query.

### Usage dashboard

The **Customer usage breakdown** dashboard shows one customer's billing, event volume by project, libraries, and each product's usage. It's a rebuild of the customer usage dashboard in Metabase. Open it from the **Usage dashboard** property on the account, which fills in the organization and its projects and picks the US or EU copy. Don't press "Save filters" on it, because that saves your customer's IDs for everyone.

## Key data tables

These are the tables we query most, under the names the SQL editor uses:

| Table | Purpose | Key fields |
|-------|---------|------------|
| `postgres.prod.invoice_with_annual` | Billing data with revenue amortization | Revenue (mrr), billing period, type (annual, completed, upcoming, etc.) |
| `postgres.prod.billing_usagereport` | Daily usage report per organization | Date, organization, usage report |
| `postgres.posthog_organization` | Org-level configurations | Settings, feature access, creation date |
| `postgres.posthog_team` | Project/team settings | Project configuration, organization |
| `postgres.prod.billing_spike` | Usage anomaly detection | Spike date, z-score, affected metric |

## Query traps

- `onboarding_stage` holds the Onboarding Pipeline value, such as `1. New Account` or `Sales Handoff`. Its `Not Eligible` is a stage, not the eligibility value `Not eligible`. To filter the queue, use `onboarding_eligibility`, which is `Eligible`, `In progress`, `Done`, or `Not eligible`.
- The `convo_*` columns count messages from anyone at PostHog, not only our team. For what our team did, use the `onboarding_*` columns, such as `onboarding_outbound` next to `convo_outbound`.
- Usage columns are daily. `usage_as_of` is the last day they cover for that organization, and it can be old.
- Some production Postgres copies hold other projects' rows too, such as `postgres.customer_analytics_account`. Filter on `team_id = 2`.
- `postgres.posthog_organization` and `postgres.posthog_team` are US only. EU rows are in `eu_postgres_posthog_organization` and `eu_postgres_posthog_team`.
