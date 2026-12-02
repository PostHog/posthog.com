---
title: What most FDE teams get wrong (and how we're fixing it)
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
  metaTitle: 'What most FDE teams get wrong'
  metaDescription: "How our forward deployed engineers (FDEs) make their work compound with a shared knowledgebase."
---

When I joined PostHog's [Forward Deployed Engineering](/blog/forward-deployed-engineer) team four months ago, a well-meaning friend told me: "Are you sure? The FDE model doesn't scale."

I get where he's coming from. The traditional FDE model delivers value through completed projects, and to complete more projects, you needed more FDEs.

But that's just not true anymore in 2026. FDE teams that still believe headcount is the bottleneck are facing at least one of these operational inefficiencies:

- **Mistake #1: Starting every FDE engagement from scratch.** When a new project comes in, most FDE teams scope it from zero. And if you give the same project to 10 teams, you'll get 10 different scopes and methods. That means lessons each engagement never build on top of each other.

- **Mistake #2: Tribal knowledge and scattered context.** People don't record the details of what actually happened. All of the questions, answers, lessons, and decisions get lost across Google Drive, Notion, Slack, and email. Or even worse, it sits on someone's local machine (or in their brains).

Both are entirely solvable when you work at an AI-native company. Here's how we're doing it at PostHog.

![Customer value versus FDE headcount](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_same_team_landscape_0d8b72be0b.png)

## The FDE brain: Our compounding knowledgebase

Every FDE engagement teaches us something we can reuse as a starting point for the next one, like a recurring question, proven design pattern, or failed processes. In the past, most of that knowledge would get siloed and lost between projects.

Our founding FDE [Joshua](/community/profiles/32997) came up with the idea of an FDE brain based on Andrej Karpathy's [LLM Wiki design](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) to solve this. It turns raw documents into structured Markdown to capture work that [compounds across customers](/handbook/forward-deployed-engineering/how-we-work#compounding-work).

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

The keyword here is "compounding." Instead of starting from scratch, each piece of information grows over time in five steps, like a ladder:

![The compounding ladder](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/compounding_ladder_42349d4523.png)

**1. Question** – Knowledge usually starts as a customer question, such as "Why does a logged-in user on our iOS app see the wrong feature flag until they restart?" The first FDE that encounters that question has to dig through the customer's app code, the SDK's flag loading, and the identify flow.

**2. Reference** – Once we figure out the answer to the question, we generalize the question into a reference that can be used for similar questions in the future. In this case, we learned that the customer's app was reading the flag once at startup before the SDK had loaded flags for the logged-in user, and kept the stale value. 

**3. Lesson** – Over time, as that reference answer gets used in the wild, we spot learnings such as "Never read a flag before the SDK has loaded it for the identified user." and store them as lessons.

**4. Standard / Playbook** – Eventually, lessons cluster into groups and become a written standard and playbook for the team. For example, we turned our method for evaluating flags on the server at login into a playbook.

**5. Skill** – After running the same playbook enough times across multiple engagements, we have enough experience to turn it into an agent skill. We also sync our curated FDE skills from the brain into the PostHog Skill store so that Customer Success and Technical Account Managers can then use the same tooling with their own customers.

![FDE audit skills in the PostHog Skill store](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/skill_store_fde_audit_skills_c720f6984d.png)

Each engagement ideally starts further ahead in the ladder than previous ones. For example, in October, a customer asked us to audit their PostHog data. We didn't have a record for this type of task in our FDE brain yet, so we worked on this from scratch at the time and turned it into an agent skill.

A month later, a second customer asked for a similar audit. I ran the same skill against their 12 projects and got a full plan back in one run. This run even found five minor edge cases that the original version of the skill missed, and then updated it in the FDE brain for future runs.

## Turning project learnings into product value

In the old view, an FDE team's value was typically tied to individual customer projects, even if they claimed otherwise. Our vision for FDE is to bring customer learnings and feedback back into PostHog as product intelligence to benefit _every_ PostHog customer, and the FDE brain makes this connection tangible and traceable.

Several of our FDE engagements and learnings have become product changes like new features, bugfixes, docs, or internal feedback to other devs, such as:

- **[Feature flag creation intents](https://github.com/PostHog/posthog/pull/49586):** Users declare how they plan to evaluate a flag, such as local evaluation or preventing flicker. The form then warns them about settings that would silently break that.
- **[iOS SDK flag reload race fix](https://github.com/PostHog/posthog-ios/pull/501):** Calling `identify()` right after `init` could leave users with flags for the anonymous user instead of the identified one. We fixed it in the SDK.
- **[Wizard audit subcommands](/docs/ai-engineering/ai-wizard#audit-subcommands):** Once a skill is hardened in production, we ship it in the [PostHog Wizard](/docs/ai-engineering/ai-wizard). The audit subcommands let any customer run an automated health check on their PostHog setup.
- **[Bot detection fix for server and mobile events](https://github.com/PostHog/posthog/pull/119634):** We stopped counting a missing user agent string as a bot on server and mobile SDK events. Our Papercuts Candidate [Scout](/blog/what-is-a-scout) found this one. It's a small agent that runs on a cron and looks for product problems: bugs, SDK gaps, or missing docs. Every week it reads deliverables in the brain and our team Slack channel, writes up each product gap with evidence from an FDE engagement, and can open a fix as a follow-up.

![The Papercuts Candidate Scout's finding on server and mobile events classed as bots](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/papercuts_scout_finding_af1e3386e8.png)

Turning FDE brain knowledge into product changes also works great as a stress test. It's helped us expose real integration problems or product gaps – if we can't capture and solve the problem in a way that's reusable and extensible for others, then the job isn't done yet. 

## Lessons learned building our FDE brain

The FDE brain itself is pretty simple since it's just a Git repo of Markdown files. Instead of walking you through how it works, here are some lessons we'd share with any FDE teams trying to build their own version.

### 1. Let people work anywhere

Everyone works in different ways and on different surfaces. I prefer to work in a personal vault in Zed, but others like VSCode. All of our engagement context gets discussed in Slack, and customer meetings get transcribed in Granola.

Instead of forcing everyone to use the same tools, work can happen anywhere, but it all passes through one narrow entry point on its way into the brain:

![The hourglass model](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_design_1addd0df3b.png)

The same goes for reading from it. Early on, we learned to make the brain surface-agnostic on both ends. You can query it from a local Git copy, API routes, or a local or remote MCP. Even the PostHog agent in Slack can read from it.

![Every surface that can query the FDE brain](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/fde_brain_6d06ae5e06.png)

### 2. Make it easy to contribute

The FDE brain is only useful if people actually contribute to it, so we made it as easy as possible for anyone to add more knowledge with a couple of skills and automations:

- When I finish a piece of work, I ask my agent to record it. A skill picks the right record type, fills in the details, and opens a pull request.
- A daily job pulls our standup transcripts from Granola and turns them into meeting notes and team decisions.
- Customer conversations in Slack come in through the Slack MCP.

Every change still goes through a pull request. Automated checks catch obvious problems, then a triage step looks at which files a PR touches and decides how much review it needs (i.e. auto-merge, contributor self-review, peer full review).

![PR triage flow](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/pr_triage_bd1548f7a1.png)


### 3. Turn lessons into checks

The brain works best when you turn learnings into checks for future engagements. Humans don't know what they don't know, so instead of expecting your future self to remember to read a page or ask the agent the right question, we instruct the agent to do the check (or ask the human the right question) at the right time.

For example, in a previous engagement, we wasted a lot of time before realizing that the customer was on a very old version of our JavaScript SDK. Now, our audit skill always automatically checks what SDK version the customer is on before planning any fixes. If certain information isn't readily available, the FDE brain can ask or nudge the FDE directly.

### 4. Don't use AI if you don't have to

A lot of the questions we ask the FDE brain are mundane, like "Where does this engagement stand?" or "What did we ship last month?"

For stuff like that, we just save them as a view, which is just a fixed query plus a template that renders the same answer every time. An agent can still call a view, but it spends a few tokens on one tool call instead of thousands reading files.

The other benefit to this is that two FDEs asking the same question get the same answer in predictable formats. For example, one of those views is a handover report that shows what we built and who approved it, what comes next, and the key people involved in the engagement from the customer company. When one of our FDEs went on PTO, another used that view to easily cover their customers:

> "When my colleague Joshua went on PTO, I was able to take care of his clients easily. I knew exactly what was discussed prior and could ask any open questions on who made what decision previously."

### 5. Track what's compounding

Once we built out the FDE brain, we wanted a way to tell if it was actually paying off. Our first try was adding an `effort` field to every record and asking people to fill it in whenever they were writing to the brain. Out of 442 files, zero had filled it out. Which makes sense – when you're deep in a customer engagement, something like that is the last thing on your mind.

Instead of asking people to log things, we made the FDE brain start logging itself. Every deliverable now has a required `improvements` field that lists any gaps we found in a skill, a standard, or the product itself, or it's left empty if there weren't any. 

For example, one engagement found that our semantic layer docs didn't match how the product actually behaved. The FDE brain delivered this feedback and created the [docs fix](https://github.com/PostHog/posthog.com/pull/21639) which was merged soon after. 