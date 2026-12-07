---
title: Your AI setup
sidebar: Handbook
showTitle: true
---

Most of us work with an AI agent every day. This page tells you how to get the tools, which harness and model to use for each job, and how to keep your setup current. A harness is the app that runs a model and gives it tools, such as Claude Code, Codex, or Cursor.

Two other pages cover the rest. [Analyzing customer issues](/handbook/customer-success/using-ai-to-analyze-customer-issues) tells you how to check what an agent tells you. [How we use automation](/handbook/customer-success/how-we-use-automation) covers the scouts that watch your book.

## Get your seats

- **Claude, including Claude Code:** You need an invite to our team plan, because SSO does not add you. Request it with the 1Password SaaS Manager app in Slack.
- **ChatGPT, including Codex:** Use the company workspace, not a personal account. Ask for a seat in <PrivateLink url="https://posthog.slack.com/archives/C08U0ERMESF">#chat-gpt-team</PrivateLink>. SSO does not add you here either.
- **Gemini and Antigravity:** We do not have a company plan yet. Ask in <PrivateLink url="https://posthog.slack.com/archives/C017WDX3BFZ">#team-people-and-ops</PrivateLink> before you buy a subscription.

PostHog pays for team plan seats directly.

## Pay for a subscription on Brex

For a tool with no team plan:

1. Sign up with your work email, the one that ends in `@posthog.com`. Never use your personal email for an account that touches PostHog data.
2. Pay with the virtual card under your Brex User Limit.
3. Upload the itemized receipt and add a memo to each charge.

Most engineers spend about $200 a month on AI tools, which is the price of one top-tier subscription. If you spend several times that, compare your setup with a teammate first. The full rules are in [Spending money](/handbook/people/spending-money#software).

## Pick a harness

| Harness | Use it for |
| --- | --- |
| Claude Code | Most account work: investigations, queries, customer drafts, and PRs |
| Codex | The same work on OpenAI models |
| Cursor | Work in a repo, inside an editor |
| PostHog Desktop | PostHog's agent workspace, with PostHog skills and cloud runs |
| PostHog Slack app | Quick questions and small tasks from a Slack thread |
| Antigravity | Google models |

Start with Claude Code and the PostHog plugin. The install steps are in [Sales & CS tools](/handbook/growth/sales/sales-and-cs-tools#ai-investigation-tools). Add a second harness when a task needs a model that your first harness does not have.

- In PostHog Desktop, run on your team plan subscription, not on API pricing. API pricing costs PostHog much more for the same work.
- To work in a customer's project through the MCP, use the PostHog plugin in Claude Code. The `claude.ai` connector always signs in as you, and you cannot pick a project. Follow the [rules for impersonating users](/handbook/company/security#impersonating-users).

## Pick a model and an effort level

Effort sets how much the model thinks, checks, and tests before it answers. Higher effort takes longer and uses more of your limit.

As of December 2026:

| Task | Model | Effort |
| --- | --- | --- |
| Draft a reply, brainstorm, or take a first read of a ticket | Opus 5.5 | Low |
| Most everyday work | Opus 5.5 | Medium |
| Investigate a customer issue or audit an account | Opus 5.5 | High |
| A hard, vague problem that runs on its own for a long time | Fable 5.2 | High or max |

- **Opus 5.5** works well in a back-and-forth. Use it when you want to steer the work as it goes.
- **Fable 5.2** is hard to steer in a back-and-forth. Give it one large goal and a clear definition of done, then leave it to work. A line such as "don't stop until you are confident you are done" helps.
- **Pair them.** Let Opus do the first analysis. Then give Fable the result and ask which paths nobody has checked yet.
- **Set a large target.** To speed up a slow query, ask for "10x faster without losing any data." If you run the same query often, save it as a metric in the data catalog.

To set effort in Claude Code, use `/effort`. In the PostHog Slack app, name the model and the effort in your message, for example "use fable, with max effort." You can also [set a default model](/docs/slack#pick-a-model).

Higher effort does not make the output correct. It finds more edge cases, but it does not fix a wrong approach. Check high-effort output the same way as any other output.

## Keep your setup current

Each new model changes what works. Instructions that you wrote for the last model can slow the next one down. For example, a "think carefully" line does nothing on Opus 5.5, because it already thinks before every reply. Use a higher effort level instead.

When a new model ships:

1. Give your agent the provider's prompting guide, such as [Getting the most out of Opus 5.5](https://claude.dev/blog/getting-the-most-out-of-opus-5-5/).
2. Ask it to audit your instructions file, skills, and hooks against the guide.
3. Read the diff before you keep any change.

To see each guide when it ships, add these feeds with the [Slack RSS app](https://slack.com/help/articles/218688467-Add-RSS-feeds-to-Slack) to a channel that you read every day:

| Source | Feed |
| --- | --- |
| [claude.dev blog](https://claude.dev/blog/) | `https://claude.dev/rss.xml` |
| [OpenAI Developers blog](https://developers.openai.com/blog) | `https://developers.openai.com/rss.xml` |
| [OpenAI News](https://openai.com/news/) | `https://openai.com/news/rss.xml` |
| [Claude Code releases](https://github.com/anthropics/claude-code/releases) | `https://github.com/anthropics/claude-code/releases.atom` |
| [Codex releases](https://github.com/openai/codex/releases) | `https://github.com/openai/codex/releases.atom` |

To see what other people at PostHog learn about a new model, read the `#dev-ai` channel in Slack.

## Move your setup to another harness

Your setup has four parts: the instructions file, your skills, your MCP servers, and the agent's memories. Claude Code reads `CLAUDE.md`, and Codex and Cursor read `AGENTS.md`. The agents can do most of the move:

1. In your current harness, ask the agent to write all four parts to a new repo. Ask it to add a README that tells another agent how to set itself up.
2. Install the PostHog plugin in the new harness. The [plugin README](https://github.com/PostHog/ai-plugin#installation) has the steps for each harness.
3. Open the new harness in that repo, and ask it to set itself up from the README.
4. Ask the new agent to turn the old memories into skills. A new harness does worse until it has them.
5. Run one task that you know well in both harnesses, and compare the results.

## Daily use cases

| Task | Ask your agent | What it uses |
| --- | --- | --- |
| Prepare for a call | "Prep me for my call with Acme. Cover usage and spend changes in the last 30 days, open tickets, and recent Slack threads." | PostHog, Slack, and Granola MCP servers |
| Explain a usage or bill change | "Why did Acme's feature flag requests double after March 3? Show every query you ran." Use high effort. | PostHog MCP |
| Query an account's production data | "Use the querying-production-databases skill to count Acme's events by type for last week." | <PrivateLink url="https://us.posthog.com/project/2/skills/querying-production-databases">querying-production-databases</PrivateLink> skill |
| Triage a new ticket | Nothing. <PrivateLink url="https://github.com/PostHog/ticket-watch">ticket-watch</PrivateLink> starts a Claude Code session when a ticket is assigned to you. | ticket-watch |
| Draft a customer reply | "Draft a reply to this thread. Use only facts that you checked in this session." Use low effort. | Slack MCP |
| Fix a docs or product bug | "@PostHog open a PR that fixes this" in the Slack thread. | PostHog Slack app |
| Build an alert or a workflow | "@PostHog build a workflow that alerts me when an invoice is overdue." | PostHog Slack app |
| Start from what the team already knows about an account | Nothing. <PrivateLink url="https://github.com/PostHog/hogpilot">hogpilot</PrivateLink> gives your agent the account facts that you and your teammates already found. | hogpilot |

<TeamMember name="Christophe Eynius Tranberg" /> owns the querying-production-databases skill. <TeamMember name="Jake Sciotto" /> owns ticket-watch and hogpilot. If you cannot open one of them, ask the owner for access.

Check every answer before it reaches a customer. [Analyzing customer issues](/handbook/customer-success/using-ai-to-analyze-customer-issues) tells you how.
