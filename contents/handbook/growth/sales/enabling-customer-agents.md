---
title: Enabling your customers' agents
sidebar: Handbook
showTitle: true
---

A growing share of our customers don't use PostHog. Their agents do. They ask Claude Code or Cursor for a number, the agent calls our MCP, and whatever comes back is "what PostHog says". If their agents get inconsistent answers, fail tool calls, or have to write raw SQL for everything, the customer concludes PostHog is hard to work with, and the next thing they try is building their own.

So the job has a new layer. We still teach the person. We also make sure PostHog is a reliable, accurate surface for their agents, and we treat agent friction as an account health signal. If they never open the UI, fine. Let's make sure their agents are getting what they need.

This is the account-level version of this work. For how to do it in a single training session, see [running product training sessions](/handbook/growth/sales/customer-training), which also has the semantic layer reference table.

## What an agent depends on

In rough order of impact. Each one is something you can check in a customer's project in a few minutes.

| Layer | What it gives their agents | How to check | What to do |
|---|---|---|---|
| **Sources** | More questions answerable in one place: billing, CRM, support, product data side by side | Data warehouse → Sources. How many? Any failing syncs? | Ask what data they wish was next to product data. Offer to set up the source. |
| **Data catalog: metrics** | One definition of "active users" or "conversion" that every agent uses | `system.information_schema.metrics`, or the Data catalog page. Empty? | Seed it with the 5–10 numbers they ask about most. The `setting-up-data-catalog` skill does the first pass. |
| **Data catalog: certifications and relationships** | Which tables to trust and how they join, so the agent doesn't guess | Certified tables count; proposals in the review queue | Certify the core tables. Review the queue with them. |
| **Event and property descriptions** | The agent knows what `checkout_complete` means without reading code | Data management → Events. How many have descriptions? | Have them bulk-describe their top 50 events. Their agent can draft them. |
| **Project agent instructions** | Standing context: what the product is, what the key events are, what not to do | Settings → Project → AI → Agent instructions | Draft it with them in the session. It's a page, not a project. |
| **Skills** | Repeatable procedures: "here's how we calculate activation" | Skills store | Turn their recurring questions into a skill. See [turning knowledge into agent skills](/handbook/growth/sales/turning-knowledge-into-agent-skills). |
| **Business Knowledge** | Their docs and context readable by their own agents through a read-only key | Business Knowledge page (private beta) | Connect their internal docs. Give them the [connect your agent](/docs/business-knowledge/connect-your-agent) docs. |
| **Scouts and Replay Vision scanners** | Findings that arrive, instead of questions they have to think to ask | Self-driving inbox; scanners list | Create one of each, scoped to something they named, and leave it for them to enable. |

## Order of operations

1. **Start with what they care about beyond PostHog.** Self-driving, scouts, and the wizard are the outcome of robust instrumentation, and robust instrumentation is the outcome of knowing what they're trying to do. Pitching agent features before that is six steps too soon. See [expansion discovery](/handbook/growth/sales/expansion-discovery).
2. **Look at their MCP traffic before the call.** MCP analytics shows what their agents ask and where they fail. Ten minutes there tells you which metric to seed and which event to describe.
3. **Fix the one thing that's causing repeated failures.** Usually a missing metric definition or an undescribed event.
4. **Set up the catalog and instructions with them, not for them**, at least the first time. Chris's version works well: build the dashboard or the metric through an AI conversation in front of them, so they see how to prompt it. They learn the mechanism, not just the output.
5. **Then add sources and Business Knowledge**, once the core product data is trustworthy.
6. **Then** scouts, scanners, and self-driving.

## Build the first 80%, then hand it over

Customers rarely implement a recommendation from a doc. They do finish something you started. Things that are safe to build in a customer's project without asking first, because they change nothing the customer sees:

- A proposed metric in the data catalog (it stays proposed until they approve it)
- A Replay Vision scanner or scout, left disabled
- A saved query or insight in a folder with your name on it
- Event descriptions written up in a message or doc for them to apply. There's no propose-and-accept step for descriptions, so writing them straight into the project changes what the customer sees.

Things to ask about first: anything that changes billing, sends data out (destinations, batch exports), changes a flag or experiment, or touches a project with restricted access.

Some customers love this. Some will tell you never to enter their tenant without asking. You find the line by starting with "here's what I saw in your data" and watching the reaction. If a hand gets slapped, you back off and work through proposals and prompts only. Log the preference in Customer Analytics so the next person knows.

## Send the prompt, not the click path

Assume every recommendation you send gets pasted into an agent. Write it so the agent can act on it:

- Name the metric, event, or table exactly.
- Say what "done" looks like ("a certified `daily_active_teams` metric that matches the number on their finance dashboard").
- Include the MCP tool or skill to use when there is one.
- Keep the human explanation above it, short, so the person knows what they're asking for.

Bad: "You should consider setting up a metric for activation." Good: "Ask your agent: 'Using the setting-up-data-catalog skill, create a proposed metric called activated_accounts defined as accounts with ≥3 `project_created` events in their first 7 days. Don't approve it, I'll review.'"

## Agent friction is an account health signal

The NoHog pattern often starts with a bad agent experience, not a pricing conversation. Watch for:

- **Failing MCP tool calls**, especially the same call failing repeatedly. Usually scopes (data catalog tools need `data_catalog`; approvals need `data_catalog_approval`) or a tool that doesn't exist anymore.
- **The same raw SQL every day** for the same number. That's a metric that should exist in the catalog. Create a proposed metric and tell them why.
- **Different agents getting different answers** to the same question. No certified tables, no metric definitions.
- **Intent clusters that look like "how do I even…"** in MCP analytics. They're reading the docs through the agent and not finding it.
- **Agent sessions that end right after an error.** Nobody came back.

Any of these on an account that's also talking about cost is a churn-risk conversation, not an enablement conversation. Tag it and talk to the CSM or TAM. For the mechanics of reading MCP traffic see the MCP analytics section of [engaging unengaged customers](/handbook/customer-success/engaging-unengaged-customers#use-mcp-analytics-to-understand-usage-intent-and-friction-points).

## What good looks like after a quarter

- Their top ten questions are catalog metrics, and the answers match their finance dashboard.
- Their core tables are certified and their main joins are reviewed relationships.
- Their agent instructions exist and mention the three things that trip agents up in their project.
- At least one non-product source is in the warehouse.
- They have a scout or a scanner they turned on themselves.
- Their MCP failure rate is boring.

## Related reading

- [Running product training sessions](/handbook/growth/sales/customer-training), including the semantic layer reference table
- [Data stack positioning](/handbook/growth/sales/data-stack-positioning)
- [Data foundations](/handbook/growth/sales/data-foundations)
- [Turning knowledge into agent skills](/handbook/growth/sales/turning-knowledge-into-agent-skills)
- [Expansion discovery](/handbook/growth/sales/expansion-discovery)
- [How we set up our agents](/handbook/customer-success/how-we-set-up-our-agents) (ours, not the customer's)
