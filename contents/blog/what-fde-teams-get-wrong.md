---
title: What most FDE teams get wrong (and how we're fixing it)
date: 2026-12-10
author:
  - jon-su
rootPage: /blog
sidebar: Blog
showTitle: true
hideAnchor: true
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/what_most_fde_teams_get_wrong_afd3deb0b7.png
featuredImageType: full
category: Inside PostHog
tags:
  - AI
  - Inside PostHog
  - Engineering
seo:
  metaTitle: "What most forward deployed engineering teams get wrong"
  metaDescription: "Most FDE teams assume headcount is the bottleneck. Here's how our forward deployed engineers use an LLM wiki to make every engagement compound."
---

When I joined PostHog's [Forward Deployed Engineering](/blog/forward-deployed-engineer) team four months ago, a well-meaning friend told me: "Are you sure? The FDE model doesn't scale."

I could see where he was coming from. The traditional FDE model delivers value through completed projects, so people assume more projects need more FDEs.

He's partly right. If you had 10x more projects, you'd still need more FDEs. But with AI, each FDE can take on far more than before, so headcount is a much smaller bottleneck than it used to be. FDE teams that still treat it as the main bottleneck are making at least one of these mistakes:

- **Mistake #1: Starting every FDE engagement from scratch.** When a new project comes in, most FDE teams scope it from zero, so lessons from previous ones never build on each other.

- **Mistake #2: Tribal knowledge and scattered context.** Nobody records what actually happened. The questions, answers, lessons, and decisions get lost across Google Drive, Notion, Slack, and email. Or worse, it all sits on someone's local machine (or in their head).

Both are solvable when you work at an AI-native company. Our fix is the FDE brain: a shared knowledge base that both people and agents can read and write. It turns every engagement into references, playbooks, and agent skills that the next engagement starts from. Here's how.

![Traditional vs. AI-native FDE scaling](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_scaling_677f8d2b97.png)

## The FDE brain: Our compounding knowledge base

The FDE brain is a Git repo of Markdown files that stores what our forward deployed engineers learn from customer engagements, in a structure that both people and AI agents can query.

Every FDE engagement produces something the next one can start from, like a recurring question, a proven design pattern, or a failed process.

To stop losing them, our founding FDE <TeamMember name="Joshua Ordehi" /> came up with an FDE brain based on Andrej Karpathy's [LLM Wiki design](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). It turns raw documents into structured Markdown to capture work that [compounds across customers](/handbook/forward-deployed-engineering/how-we-work#compounding-work).

The keyword here is "compounding." Each piece of information climbs a five-step ladder and snowballs over time:

![The compounding ladder](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/compounding_ladder_42349d4523.png)

1. Knowledge starts as a customer **question**, such as "Why does a logged-in user on our iOS app see the wrong [feature flag](/feature-flags) until they restart?" The first FDE to hit it has to dig through the customer's app code, the SDK's flag loading, and the [identify flow](/docs/product-analytics/identify).

2. Once we find the answer, we generalize it into a **reference** for similar questions. Here, the customer's app read the flag once at startup before the SDK had loaded flags for the logged-in user, and kept the stale value.

3. As that reference gets reused, we spot learnings like "Never read a flag before the SDK has loaded it for the identified user" and store them as **lessons**.

4. Eventually, related lessons become a written **standard or playbook** for the team. For example, we turned our method for evaluating flags on the server at login into a playbook.

5. Once we've run a playbook across enough engagements, we turn it into an agent **skill**. We also sync curated FDE skills from the brain into the PostHog [skills store](/docs/skills) so that [Customer Success](/blog/customer-success-at-posthog) and [Technical Account Managers](/blog/technical-account-manager) can use the same tooling with their own customers.

![FDE audit skills in the PostHog skills store](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/skill_store_fde_audit_skills_c720f6984d.png)

The idea is to start each engagement further up the ladder than the last. For example, in October, a customer asked us to audit their PostHog data. We didn't have anything for this in the FDE brain yet, so we built it from scratch and turned it into an agent skill.

A month later, a second customer asked for a similar audit. I ran the same skill against their 12 projects and got a full plan back in one go, 3x faster than the first audit. It also caught five minor edge cases the original skill missed, and we updated the skill in the FDE brain for future engagements.

## Turning project learnings into product value

In the old view, an FDE team's value was typically tied to individual customer projects. We want customer learnings to flow back into PostHog as product improvements that benefit _every_ customer. The FDE brain makes that traceable.

Several FDE engagements have turned into product changes, including new features, bug fixes, docs, and feedback to other teams:

- **[Feature flag creation intents](https://github.com/PostHog/posthog/pull/49586) (currently in beta):** Users declare how they plan to evaluate a flag, such as [local evaluation](/docs/feature-flags/local-evaluation) or [preventing flicker](/docs/feature-flags/bootstrapping). The form then warns them about settings that would silently break it.
- **[iOS SDK flag reload race fix](https://github.com/PostHog/posthog-ios/pull/501):** Calling `identify()` right after `init` could leave users with flags for the anonymous user instead of the identified one.
- **[Wizard audit subcommands](/docs/ai-engineering/ai-wizard#audit-subcommands):** Once a skill is hardened in production, we ship it in the PostHog Wizard. The audit subcommands let any customer run an automated health check on their PostHog setup.
- **[Bot detection fix for server and mobile events](https://github.com/PostHog/posthog/pull/119634):** We stopped counting a missing user agent string as a bot on server and mobile SDK events. Our "Papercuts Candidate" [Scout](/blog/what-is-a-scout) found this one.

Turning FDE brain knowledge into product changes is also a good stress test – if we can't solve a problem in a way others can reuse, the job isn't done.

## How to build an FDE knowledge base: 5 lessons

The FDE brain itself is simple. Instead of a walkthrough, here's what we'd tell any FDE team building their own.

### 1. Let people work anywhere

Everyone works differently. I use a personal vault in Zed, others use VS Code. Engagement discussions happen in Slack, and Granola transcribes customer meetings.

So we let work happen anywhere, but it all passes through one narrow entry point on its way into the brain:

![How work gets into the FDE brain](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_hourglass_e223caea32.png)

Reading works the same way: the brain is surface-agnostic on both ends. You can query it from a local Git copy, API routes, or a local or remote MCP server. Even the [PostHog Slack app](/docs/slack) can read from it.

![Every surface that can query the FDE brain](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_surfaces_0ecbca0d5a.png)

### 2. Make it easy to contribute

The FDE brain is only useful if people contribute, so we use a few skills and automations to make adding to it easy:

- When I finish a piece of work, I ask my agent to record it. A skill picks the right record type, fills in the details, and opens a pull request. Each record type has a predefined schema (example below).

<details>
<summary>See the full deliverable schema</summary>


```yaml
# Deliverable schema.
# Location: customers/<customer>/deliverables/

type: deliverable
definition: A finalized artifact shipped to a customer.
lives: "What you delivered goes where the customer wants it, in the format they prefer, and this record links to that live copy."   # what is specific to where this type lives; its store's own line comes first (structure.yaml `store_lives:`)

# Frontmatter assembly (compose_frontmatter): on-disk key order + drop-if-empty optionals.
frontmatter:
  order: [title, type, customer, status, audience, author, created, updated, delivery, engagement_type, product, milestone, shipped, live_url, approved_by, impact, supersedes, overrides, improvements, proof_source, proof]
  optional: [product, milestone, shipped, live_url, approved_by, impact, supersedes, proof_source, proof]

required_fields:
  - delivery
  - engagement_type
  - overrides
  - improvements

# A required field binds records created on or after its date, so the
# deliverables that predate the requirement stay valid without a backfill.
required_since:
  overrides: 2026-09-18
  improvements: 2026-09-18

optional_fields:
  - milestone      # the piece of the engagement this record belongs to, as its short code; a customer's manifest may require it
  - shipped
  - live_url            # the live copy: the notebook, dashboard, insight or pull request this record is the source of
  - approved_by
  - impact         # what the deliverable changed for the customer, when there is a measure
  - proof_source   # a trusted source of the customer that proves it (operational/config/ledger.yaml)
  - proof          # the check that source's type asks for: a query, a command, or a link and a quote
  - supersedes

status_values:
  - draft
  - review
  - shipped
  - superseded

# In what format was the deliverable shipped
delivery_values:
  - slack-canvas
  - slack-message
  - notebook
  - notebook-brief
  - email
  - proposal
  - document
  - report
  - docx
  - codebase-prompt
  - guide
  - dashboard
  - insight
  - annotation
  - pull-request

reference_fields:
  - supersedes
customer_required: true
```

</details>

- A daily job pulls our standup transcripts from Granola and turns them into meeting notes and team decisions.
- Customer conversations in Slack come in through the Slack MCP.

Every change still goes through a pull request. Automated checks catch obvious problems, then a triage step looks at which files a PR touches and decides how much review it needs (i.e. auto-merge, contributor self-review, peer full review).

### 3. Turn lessons into checks

Humans don't know what they don't know, so instead of expecting someone to remember to read a page or ask the right question, we have the agent run the check (or ask the human) at the right time.

In one engagement, we wasted a lot of time before realizing the customer was on a very old version of our [JavaScript SDK](/docs/libraries/js). Now our audit skill checks the customer's SDK version before planning any fixes. If information is missing, the brain asks the FDE directly.

### 4. Don't use AI if you don't have to

Many questions we ask the brain are mundane, like "Where does this engagement stand?" or "What did we ship last month?"

For those, we save the question as a view: a fixed query plus a template that renders the same answer every time. An agent can still call a view, but it spends a few tokens on one tool call instead of thousands reading files.

The other benefit is that two FDEs asking the same question get the same answer in the same format. One view is a handover report: what we built, who approved it, what comes next, and the key people on the customer side:

> "When my colleague Joshua went on PTO, I was able to take care of his clients easily. I knew exactly what was discussed prior and could ask any open questions on who made what decision previously."
>
> – <TeamMember name="Leonard Scheidemantel" photo />, Forward Deployed Engineer

### 5. Let it improve itself

We make the brain get better every time we use it, without relying on someone to remember to go back and update it.

Every deliverable now has a required `improvements` field that lists any gaps found in the deliverable itself, a skill, a standard, or the product (or stays empty if there were none). Each gap becomes a fix to the brain, the docs, or the product.

For example, one engagement found that our [semantic layer](/docs/semantic-layer) docs didn't match how the product behaved. This led to a [docs fix PR](https://github.com/PostHog/posthog.com/pull/21639), which was merged soon after.

## The takeaway for FDE teams

Headcount is still a bottleneck for FDE teams, but a much smaller one when you use AI to make knowledge compound and scale. Make every engagement record what you learned and put it all in one place that agents can query.

For more on how our FDE team works day to day, read [how we work](/handbook/forward-deployed-engineering/how-we-work) in our handbook, or run the same audits yourself with the [Wizard's audit subcommands](/docs/ai-engineering/ai-wizard#audit-subcommands).
