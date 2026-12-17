---
title: Technical support subject matter experts (SMEs)
sidebar: Handbook
showTitle: true
---

## Why we have SMEs

As we add more products to PostHog, it becomes increasingly difficult for individual support engineers to effectively work across every product. SMEs help us maintain deep expertise across our products and ensure every ticket gets answered by someone who really knows their stuff.

By allowing SMEs to own groups of PostHog products, we build the knowledge needed to delight users with better and faster answers, and develop close relationships with product teams so we can advocate for fixes and features that actually matter to users.

## Product ownership

### Product groups

We group PostHog's products by the [small team](/teams) that owns them:

| Product group | Teams and products | Tag |
|---|---|---|
| Analytics (shared) | [Analytics](/teams/analytics), [Dashboards and Charts](/teams/dashboards-and-charts), [Query Performance](/teams/query-performance), [Ingestion](/teams/ingestion), [Growth](/teams/growth), [Platform UX](/teams/platform-ux), [Cloud Platform](/teams/cloud-platform), [Cloud Foundations](/teams/cloud-foundations), [Developer Experience](/teams/developer-experience), [Website](/teams/website), [ClickHouse](/teams/clickhouse) (data deletion requests) | `support_sme_analytics` |
| Data pipelines and warehouse | [Warehouse Pipelines](/teams/warehouse-pipelines) (warehouse sources), [Warehouse](/teams/warehouse), [Data modeling](/teams/data-modeling), [Data Tools](/teams/data-tools), batch exports | `support_sme_data` |
| Workflows and messaging | [Workflows](/teams/workflows), [Conversations](/teams/conversations) (including Surveys) | `support_sme_workflows_messaging` |
| Replay, flags, and experiments | [Replay](/teams/replay), [Feature Flags](/teams/feature-flags), [Experiments](/teams/experiments) | `support_sme_replay_flags_experiments` |
| AI, observability, and SDKs | [Self-driving](/teams/self-driving) (PostHog AI), [Surfaces](/teams/surfaces) (including PostHog Desktop), [AI Observability](/teams/ai-observability), [AI Research](/teams/ai-research), [Context & MCP](/teams/context-and-mcp), [MCP analytics](/teams/mcp-analytics), [Wizard & Docs](/teams/wizard-and-docs), [Agent Infrastructure](/teams/agent-infrastructure) (including the AI gateway), [Error Tracking](/teams/error-tracking), [APM](/teams/apm) (logs, traces, metrics), [Client Libraries](/teams/client-libraries), [Mobile App](/teams/mobile-app) | `support_sme_observability_ai_client_libraries` |
| Accounts and billing | [Billing](/teams/billing), [Platform features](/teams/platform-features) (login, SSO), legal documents (DPA, BAA) | `support_sme_accounts_billing` |
| Unclassified (shared) | Tickets triage can't match to a group above, including anything tagged `support_needs_triage` | `support_sme_unknown` |

Triage reads this table for every new ticket and adds the tag for the group that covers the ticket's team, so a change here changes routing as soon as it merges. Use team names exactly as they appear on [/teams](/teams), and don't change a tag without updating the SME views and Slack alerts that filter on it. If a team isn't listed, its tickets end up unclassified – let <TeamMember name="Abigail Richardson" photo /> know so we can add it.

**A note on these groupings**: We rebalance these groups as products grow, new ones launch, or ticket volumes shift.

### SME ownership

All technical support engineers, regardless of SME ownership, work on:
- **Analytics products** - work for this product group is shared as it represents the highest proportion of our tickets.
- **Unclassified tickets** - where possible, these tickets should be tagged with the correct engineering team.

Beyond that, we have SMEs who own specific product groups. We aim for an SME in EU, NA East, and NA West for every product group, so each group is covered across the day:

| Product group | EU | NA East | NA West |
|---|---|---|---|
| Data pipelines and warehouse | <TeamMember name="Chris Shine" photo /> | <TeamMember name="Kyle Swank" photo /> | |
| Workflows and messaging | <TeamMember name="Ben Lea" photo /> | | |
| Replay, flags, and experiments | <TeamMember name="Christian Rafferty" photo /> | | <TeamMember name="Phillip Ramirez" photo /> |
| AI, observability, and SDKs | | | <TeamMember name="Steven Shults" photo /> |
| Analytics | <TeamMember name="Xander Jones" photo />, <TeamMember name="Alin-emanuel Cîciu" photo /> | | |
| Accounts and billing | <TeamMember name="Eleftheria Trivyzaki" photo /> | <TeamMember name="Ben Haynes" photo /> | |


## What SMEs actually do

Being an SME means you're the go-to person for your product group. This breaks down into three key aspects:

### Own the customer perspective
- Maintain oversight of all tickets in your product group
- Spot patterns and common themes
- Understand what bugs are frustrating users most
- Know what features users are asking for

### Partner with engineering teams
- Build good relationships with the engineering teams who own your products
- Consider attending their standups occasionally (you don't need to go to every one)
- Keep an eye on their Slack channels to know what's recently shipped and what's being worked on
- Understand what's on their roadmap
- Bring customer context to help with their quarterly planning - what bugs are most prominent, what features users want most

### Improve support
- Look to improve the support experience within your product group
- Identify ways we can proactively help customers and prevent tickets (e.g. docs, in-app prompts, automatic checks)
- Look for ways to streamline support operations for your product group (i.e. identify most common investigation steps that could be surfaced onto tickets automatically)

## How to work as an SME

### Your PostHog Support views

SMEs each have a dedicated view in PostHog Support that includes:
- Tickets created from Slack and MS Teams channels
- Tickets submitted in-app

These views contain tickets from your specific product groups (see groupings above) **and** all shared product groups (analytics and unclassified tickets). If there are any unclassified tickets that appear in your view (tickets in the 'Support' group), then where possible please assign these to the correct product. Let <TeamMember name="Abigail Richardson" photo /> know if there are certain types of tickets which regularly appear in the 'Support' group.

**Important**: These views show tickets assigned to other team members too, giving you full context of your products. Jump in if you know something off the top of your head or see someone stuck.

### Your daily workflow

Start your day with your SME views. Build your knowledge. Get really good at your products. Once you're on top of your SME queue, move to the <PrivateLink url="https://us.posthog.com/project/2/support/tickets?view=eO1HETSX">support shared view</PrivateLink> which has all tickets the technical <SmallTeam slug="support">support team</SmallTeam> is responsible for.

**But here's the key**: you're not locked into only your SME products. The goal is expertise, not silos. If you're caught up and the shared queue needs attention, dive in. If you're swamped and someone else can help with your SME queue, ask for it.

### Coverage and coordination

You and your SME counterparts in the other timezones should work together to:
- Share knowledge, patterns, and themes you're seeing in tickets
- Coordinate on holiday planning - can you stagger time off to maintain coverage?
- Call out when your SME queue is especially busy and you need help
- Communicate in #team-support about coverage gaps or when you need backup

As we grow, we'll need less manual coordination. For now, always consider coverage and communicate proactively.

### Attending product team offsites

You work closely with the engineering teams behind your products, so when one of them runs an offsite, it's natural to want to be there. Time in person with your product team can be genuinely valuable. A few things to make it work:

- **Give <TeamMember name="Abigail Richardson" photo /> a shout early.** The moment it's on your radar, flag it, so we can sort coverage together. Every now and then we might have to say no if support's stretched thin - and that's better to hear before you've booked flights.

- **Have a reason, or make it easy.** You likely partner with a few different teams, and you can't be at every one of their offsites — nor should you try to be. Joining makes most sense when there's something specific you'll get out of being there in person, or the offsite is local enough that turning up is cheap and easy.

- **You're still on support.** It's their offsite, not yours — so keep up with your normal tickets while you're there. Soak up the context and dip into their agenda, just don't vanish from the queue.

- **Don't leave customers hanging.** We won't post customer notices for these trips, so from a user's side nothing should feel different. People shouldn't be waiting around just because you're away — stay as responsive as you'd be any other week.

None of this is meant to put you off. Loop us in early, keep customers the priority, and these trips are a great thing to do.

