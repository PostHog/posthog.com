---
title: How we built an FDE brain
date: 2026-12-02
author:
  - jon-su
rootPage: /blog
sidebar: Blog
showTitle: true
hideAnchor: true
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/Blog_Job_Posts_70bb45215b.png
featuredImageType: full
category: Inside PostHog
tags:
  - AI
  - Inside PostHog
  - Engineering
seo:
  metaTitle: 'How we built an FDE brain'
  metaDescription: "How PostHog's forward deployed engineers made their work compound: a markdown repo of customer questions, decisions, and playbooks that agents can query."
---

When I joined PostHog's [Forward Deployed Engineering](/blog/forward-deployed-engineer) team three months ago, a well-meaning friend told me: "Are you sure? The FDE model doesn't scale."

And I get why he'd think that. The traditional FDE model delivers customer value through completed projects, and to complete more projects, you presumably need more FDEs. But that's just not true anymore.

An FDE team that thinks their headcount is the problem in 2026 is usually facing one or both of these operational inefficiencies:

- **Mistake #1: Starting every FDE engagement from scratch.** When a new project comes in, most FDE teams scope it from zero. And if you give the same project to 10 teams, you'll get 10 different scopes and methods. That means lessons each engagement never build up on top each other.

- **Mistake #2: Tribal knowledge and scattered context.** People don't record the details of what actually happened. All of the questions, answers, lessons, and decisions get lost across Google Drive, Notion, Slack, and email. Or even worse, it sits on someone's local machine (or in their brains).

These are entirely solvable problems if you work at an AI-native company (see scientifically proven graph below).

![Customer value versus FDE headcount](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_same_team_landscape_0d8b72be0b.png)

Here's how we do it at PostHog.

## The FDE brain: A compounding knowledgebase

Our founding FDE [Joshua](/community/profiles/32997) came up with the idea of an FDE brain based on Andrej Karpathy's [LLM Wiki design](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). It turns raw documents into a Markdown knowledgebase that LLMs can query so that we can capture work that [compounds across customers](/handbook/forward-deployed-engineering/how-we-work#compounding-work).

The keyword here is "compounding." Every engagement teaches us something we can reuse as a starting point for the next one, like a recurring question, proven design pattern, or failed processes. So instead of starting from scratch, each piece of information grows over time in five steps, like a ladder:

![The compounding ladder](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/compounding_ladder_42349d4523.png)

**1. Question** – Knowledge usually starts as a customer question, such as "Why does a logged-in user on our iOS app see the wrong feature flag until they restart?" The first FDE that encounters that question has to dig through the customer's app code, the SDK's flag loading, and the identify flow. We learned that the customer's app was reading the flag once at startup before the SDK had loaded flags for the logged-in user, and kept the stale value.

**2. Reference** – Once we figure out the answer to the question, we generalize the question into a reference that can be used for similar questions in the future. A variant of the previous question might be something like "Why does a user see a different variant right after they sign up?" and it has the same answer.

**3. Lesson** – Over time, as that reference answer gets used in the wild, we spot lessons such as "Never read a flag before the SDK has loaded it for the identified user."

**4. Standard / Playbook** – Eventually, lessons cluster into groups and can become a written standard and playbook for the team, like our method for evaluating flags on the server at login, so the app has the right values before it draws the first screen.

**5. Skill** – After running the same playbook enough times, we have enough context and experience to turn it into a reusable and automatable agent skill. Sometimes these become contributions back into the product as new features, bugfixes, doc edits, or internal feedback to other dev teams. Here are some examples of changes our FDE team made off the back of customer-facing work:

- **[Feature flag creation intents](https://github.com/PostHog/posthog/pull/49586):** Users declare how they plan to evaluate a flag (e.g. local evaluation, preventing flicker), and the form warns them about settings that would silently break that.
- **[iOS SDK flag reload race fix](https://github.com/PostHog/posthog-ios/pull/501):** Fixed a bug where calling identify() right after init could leave users with flags for the anonymous user instead of the identified one.

The long-term goal is a self-improving loop where future engagements start further ahead.  For example, in October, a customer asked us to audit their PostHog data. We didn't have a record for this type of task in our FDE brain yet, so we worked on this from scratch the first time and turned it into an agent skill.

A month later, a second customer asked for a similar audit. I ran the skill against their 12 projects and got a full plan back in one run. This second run even found five minor edge cases in the skill and updated it in the FDE brain.

Without the brain, I might not have even known we did a similar audit in the past. I'd have repeated that day of rework, mistakes included.

The brain also helps with onboarding new teammates, knowledge transfer, and everyday work. When one of our FDEs went on PTO, another FDE used the brain to cover their customers:

> "When my colleague Joshua went on PTO, I was able to take care of his clients. I knew exactly what was discussed prior and could ask any open questions on who made what decision previously."


## How the FDE brain actually works

Day to day, each FDE works wherever and however they prefer, and in-progress work can live in different systems. For example, I work in Zed, inside a personal vault that mirrors our team brain. Engagement context might get discussed in Slack. Customer meetings get transcribed in Granola. Or you might be working on actual code.

The work can happen in lots of places, but it all passes through one narrow entry point, our capture pipeline. The end goal is to promote that work into the team brain as a final target to make the knowledge visible and transparent internally as a centralized source of truth. 

![The hourglass model](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_design_1addd0df3b.png)

Making the brain surface-agnostic on both ends was a big lesson early on. You can query it from a local Git copy, API routes, or a local or remote MCP. Even the PostHog agent in Slack can read from it!

![Every surface that can query the FDE brain](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_6d06ae5e06.png)

### Capturing and storing knowledge

Here's how we promote work from local environments into the brain:

1. A local Claude Skill turns my work into the right record type, then opens a PR for it.
2. A GitHub workflow polls Granola daily for our standup meetings. It creates `meeting` and team `decision` records from the transcripts.
3. I use the Slack MCP to pull customer comms from Slack into the brain as `reference` records.

To stop pull requests becoming the bottleneck, we added validation gates that must pass before a merge. Because the checks run upfront, contributors know they're unlikely to break anything. And every contribution meets a quality bar.

The gates we currently have:

- `validate`: Blocks a PR when a record does not meet its predefined schema
- `engine`: Blocks a PR when the tests for the repo fail
- `prose`: Blocks a PR when Vale finds an error in a customer deliverable
- `pr-checks`: Blocks a PR whose title isn't a conventional commit or whose description is missing template sections
- `changeset`: Blocks a PR that changes a core system file without a changeset

On top of these gates, an automated PR triage system checks which files a PR changes Then, based on what files were changed, it'll either auto-merge, request a quick self-review from the contributor, or a full peer review from another FDE.

![PR triage flow](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/pr_triage_bd1548f7a1.png)

The only AI magic we've added is a machine-enforced schema for each record type. Here's an example schema for our `deliverable` record type. A deliverable records an artifact we shipped to a customer during an engagement such as a dashboard, report, prompt, or PR:

```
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

### Retrieving and using knowledge

One of our lessons from this is that the brain works best when knowledge becomes questions asked at the right time. For example, the skill now asks which SDK versions a customer runs before it plans any fix. This helps ground the agent in a series of checks at predefined intervals. If a skill consistently skips a check, it should probably be split into separate skills, and anything code can check should move into deterministic linters.

## What's next

We didn't build the brain only as a team knowledge base. Earlier, we said an FDE team's value is usually tied to individual customer projects.

The bigger FDE vision is to bring customer learnings and feedback back into PostHog as product intelligence. That benefits every PostHog customer. Real customer work is a stress test for PostHog in the wild. It's sometimes the quickest way to expose real integration problems or product gaps. We think this [compounding work](/handbook/forward-deployed-engineering/how-we-work#compounding-work) is where FDE work will create the most value.

So we need to take what worked for one customer and scale it out to N customers. The FDE brain is the mechanism we built to do that.

Here are some experiments we're running to feed improvements back to PostHog and our customers:

1. We sync our curated FDE skills from the brain into the PostHog Skill store. Customer Success and Technical Account Managers can then use the same tooling with their own customers.

![FDE audit skills in the PostHog Skill store](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/skill_store_fde_audit_skills_c720f6984d.png)

2. Once skills are hardened in production, we ship them in the [PostHog Wizard](/docs/ai-engineering/ai-wizard), which every customer can self-serve. One example is the Wizard's [audit subcommands](/docs/ai-engineering/ai-wizard#audit-subcommands). They let any customer run an automated health check on their PostHog setup.

3. We also recently built a Papercuts Candidate [Scout](/blog/what-is-a-scout), a small agent that runs on a cron. It looks for product problems: bugs, SDK gaps, or missing docs. Every week it reads deliverables in the brain and our team Slack channel. When it finds a product gap, it writes up the finding with evidence from an FDE engagement. It can also open a fix for the gap as a follow-up. One recent fix from this Scout was [not counting a missing user agent string as a bot on server and mobile SDK events](https://github.com/PostHog/posthog/pull/119634).

![The Papercuts Candidate Scout's finding on server and mobile events classed as bots](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/papercuts_scout_finding_af1e3386e8.png)

The biggest benefit of the FDE brain is a solid foundation anyone can build on. People can add their own tools, automations, and interfaces without touching the brain's structure. 

So, yeah. We scale.