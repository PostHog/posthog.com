---
title: Running product training sessions
sidebar: Handbook
showTitle: true
---

> **Purpose** - Get new PostHog customers self-sufficient and primed to explore more of PostHog.
> **Format** - Two live group sessions for up to 30 people across product, marketing, and engineering.
> **Total TAM time** - ~2.5–3.5 hours live delivery, plus ~one hour prep per session.

This document tells you what to cover in a training session and why it matters. It's not a script or the only way to approach training. Consider this a good baseline but you will want to always run it in your own voice, in whatever order fits the customer's needs. Product training is a separate and optional activity you can run with an account if you believe it will increase usage and help them derive more value from PostHog. 

PostHog AI and MCP should be woven into every demo and practical. Don't teach them as standalone features. Use them as the way you build things in front of the room. The goal is for everyone to leave thinking AI-assisted analytics is the normal way to work. [Teach the person and enrich their agentic workflow](#teach-the-person-and-enrich-their-agentic-workflow) covers how.

## Teach the person and enrich their agentic workflow

A large number of our customers do their day-to-day work in PostHog through an agent. So we should ensure our training sessions serve that style of working.

Customers using agents have a goal we can help them with by equipping them with context on what to ask for and how to sense check their agents' output. So training sessions are a great forum to explain the concept, show it in the UI, and pair every part with its MCP equivalent. The UI is how you build their mental model of PostHog, while our MCP is how they'll most likely end up using it. By the end, they should know how to point their agent at PostHog, and have a rough understanding of the context behind its output.

### Show the UI for customers, then show what agents can do

1. **Explain the product and show it in the UI, grounded in their use case.** This is to enrich the customer's mental model.
2. **Show what your agent can do.** Bring your own agent, connected to [our MCP](/docs/model-context-protocol), to demonstrate the minimum viable output for the product(s) you're demoing.
3. **Review the agent's output live and map it to their mental model.** Compare the agent's result with what you see in the UI.

Below are a few examples of training session topics tailored for a human-agent training:

| Topic                      | Show in the UI                             | Then prompt your agent                                                                | What you should sense check                                      |
| -------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Events and properties      | Open an event on the Activity page         | "What are our most common events, and what properties does `signup_completed` carry?" | The events are the ones they'd expect, not autocapture noise     |
| Persons and `identify()`   | A person profile, anonymous vs identified  | "How many identified users signed up last week?"                                      | Whether the count includes anonymous users                       |
| Funnels                    | Build the onboarding funnel                | "Build a funnel from signup to first project created, last 30 days"                   | The step order, conversion window and date range                 |
| Session replay             | Filter replays to people who dropped off   | "Find recordings of users who dropped off at step 2 of that funnel"                   | Watch one – does it show what the funnel says?                   |
| Dashboards                 | Save insights to a dashboard and subscribe | "Add that funnel to our onboarding dashboard"                                         | That it landed on the right dashboard, with the right filters    |
| Feature flags              | Create a flag for a real segment           | "Create a flag called `new-checkout-flow` at 20%, US users only"                      | The rollout and the targeting in the UI before anyone enables it |
| Experiments                | Draft an experiment from a hypothesis      | "Draft an experiment for the new checkout with conversion as the primary metric"      | The primary metric is the one they meant                         |

To ensure you maximize time with the customer, have a few agent sessions already open with your prompts sent so you don't spend the call waiting for the agent to respond. Run each prompt once beforehand to make sure your agent can actually do it.

### Pick examples from how they already work

Before the session, build an understanding of how customers actually use PostHog:
- **Project 2 telemetry.** The <PrivateLink url="https://us.posthog.com/project/2/dashboard/557459">Engagement metrics dashboard</PrivateLink> shows each person's activity across products, in the UI and through the MCP. It tells you who works through an agent, and which products they lean on.
- **MCP Analytics.** <PrivateLink url="https://us.posthog.com/project/2/mcp-analytics/sessions">MCP Analytics</PrivateLink> shows the intent behind their tool calls: what they're trying to get done through their agent.

Whenever possible, build your session's examples from these: their events, their funnels, and the questions they already send to their agent.

### Going deeper: make their agents' answers consistent

Once people can steer their agents, the next problem can show up at the level of their organization. Two folks can ask their agents the same question and get different numbers. For example, each agent guessed what "active user" means, or what's their true MRR. Closing that gap lifts the quality of every agent's output across the customer's team.

So how do we help customers with this? Our semantic layer!

This deserves its own session for specific users: data engineers, analytics engineers, and engineering teams. These are the folks on your customer's team who own the definitions and tables everyone else's agents query, and engineering leads who want their team's agents working from the same numbers.

This is the in-session version. For the account-level checklist and how to spot agent friction over time, see [enabling your customers' agents](/handbook/growth/sales/enabling-customer-agents).

| What their agents would otherwise guess                                    | Where it lives in PostHog                                                                                                                             |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| What their numbers mean ("activation", "MRR", "weekly active teams")       | [Metrics](/docs/semantic-layer/metrics) in the semantic layer. Agents connected to the PostHog MCP check here first for metric questions.              |
| Which tables to trust and how they join                                    | [Certifications and relationships](/docs/semantic-layer/certifications-and-relationships) (data warehouse tables and views)                            |
| What each event and property means                                         | Event and property descriptions in data management, which PostHog AI and MCP agents both read                                                         |
| How the team works: naming, conventions, where things live                 | Project [agent instructions](/docs/tasks/agent-instructions) for PostHog's cloud agents, and the team's own `AGENTS.md` or `CLAUDE.md` for local ones |
| Workflows they repeat ("write the weekly growth update", "check a launch") | Team [skills](/docs/skills)                                                                                                                           |
| Facts about the business: pricing, plans, policies                         | [Business Knowledge](/docs/business-knowledge) (private beta)                                                                                         |

The [semantic layer](/docs/semantic-layer) works by ensuring humans own agents' generations. Anything an agent proposes stays `proposed` until a person approves it, which gives your audience for this session a clear action item.

**Before the session, get them 80% of the way there:**
- Check their agents can reach the semantic layer. The `data-catalog-*` tools only show up in the PostHog MCP when their key has the `data_catalog` scope, and whoever approves metrics also needs `data_catalog_approval`.
- Find the questions the team asks most. Use their MCP Analytics intents, PostHog AI queries.
- Draft the kit:
  - metrics proposed from their most-used insights (the `setting-up-data-catalog` skill does this for you)
  - descriptions for the events and properties those metrics depend on
  - one team skill for their most repeated workflow
  - the first draft of their project agent instructions (a project admin on their side has to save them)
- Jot down every assumption you made, so they can correct you or confirm accuracy.
- See if anyone from the data modeling team wants to join! The semantic layer is still new, so it could be useful to learn more from customers.

**During the session:**
1. Discover what their current problems are with agentic output, and the workload of sense checking their teams' work.
2. Demo your initial working solution and edit it together or answer questions live. Up to you on how to run this, but the meat of it is doing the prework of discovery and unblocking them so they can fill in the remaining 20%.

## Pre-session work

Do this before Session 1. The prep is what separates a useful session from a product tour that is easily forgotten.

### Understand what will make the session valuable

Gather answers to the following questions (you may know the answers but it's still worth asking the customer directly):

- "What are the three questions about your users you can't answer today?"

- "What tools are you replacing or supplementing with PostHog?" (GA4, Amplitude, LaunchDarkly, etc.)

- "Who on your team do you want using PostHog daily? What are their roles?"

- "How heavily have your teams adopted AI tools and workflows?" (This sets up the MCP conversation later.)

### Decide what to show

- If the customer already has a PostHog instance, you may want to use it for the training session. It is easier for new users to understand how PostHog works if they're familiar with the data they're looking at. Make sure you have permission from an Owner or Admin before Session 1.

- Review their account in Metabase to get a better understanding of existing usage. Are events named consistently? Are they identifying users? Is autocapture on? Note the gaps – you'll address them in Session 1.

- If the customer's instance has not been well instrumented (poor event taxonomy, instrumentation gaps, or limited product adoption), it may be better to use a demo instance with data that closely resembles what the customer might have. If it's really bad, consider waiting to do training until you've helped them improve it.

### Prep a dashboard

- Build a dashboard from their actual data (or something closely resembling it). Three to five insights that answer their key user questions above. You'll refine it live, but showing up with something already built saves 15 minutes of dead air and proves you did the homework.

### Prep a session summary

- Generating a session summary can take a few minutes. Instead of doing it live during training, create one ahead of time that you can show.

### Confirm attendees have access

- Confirm via admin panel that attendees can sign up by themselves (Authentication Domains have been configured) or that they've been invited.

- Consider sending attendees a welcome email if they're new to PostHog. Use this as an opportunity to tell them what PostHog is and how they can access it.

<CalloutBox icon="IconInfo" title="A note on scheduling" type="fyi">
If possible, schedule both sessions in the same week. Monday/Thursday or Tuesday/Friday. A long gap between sessions kills momentum.
</CalloutBox>

## Session 1: PostHog fundamentals

**Audience** - Everyone. Product, engineering, marketing, data, leadership.

**Duration** - 90 minutes (65 min content, 15 min Q&A, 10 min buffer).

**Deliverable** - A working dashboard in their project. Every attendee knows how to build an insight and watch a replay.

### Why it matters

This is the only session that's guaranteed. If they never show up for Session 2, this has to be enough to make PostHog stick. Every topic here maps to the most-visited pages in our docs.

### Topics to cover

#### Intro to PostHog (5 min)

- We want to jump into the product as quickly as possible – keep this brief. It's not a sales pitch but rather an overview of the platform and why it can help product engineers build more successful products.

- Avoid talking through the individual products at this point. It's better to show them.

- Make sure everyone is able to sign into PostHog.

#### The data model (10 min)

**Events**

- Start on the Activity page and explain that Events are the backbone of how PostHog works. Differentiate between autocapture and custom events. Open an event to show that it has properties.

- Quick note on frontend vs. backend capture. Backend is more reliable. Frontend captures richer interaction data. Both have a place.

- Ask PostHog AI "What are the most common events in this project?". This will orient the room and let them see PostHog AI can access and understand their events.

**Persons and properties**

- Show the difference between identified and anonymous users. Explain how `identify()` stitches anonymous and known users together.

- Show them a person profile and what lives there. Point out what person properties are and give examples of useful ones in the customer's context.

**Cohorts**

- Build one live using PostHog AI: "users who signed up in the last seven days" or whatever matches their product. Give real examples of other useful cohorts they may want to explore (e.g. power users, early adopters, likely to churn, etc.)

- Explain that cohorts can be automatically updated and are reusable across different parts of PostHog. Create cohorts to learn from the behaviors of specific groups of users.

Pause for questions. Allow for some awkward silence.

#### Building insights (15 min)

The core of the session. Don't teach insight types in the abstract. Build them around a real question from the pre-session prep.

**Trends**

- "How many users signed up this week vs. last week?"

- Show total count, unique users, breakdown by property, and aggregation of property values.

- Flip through visualizations: line, bar, number. Same data tells different stories depending on the display.

**Funnels**

- "Where are users dropping off in our onboarding flow?"

- Build a three- to four-step funnel from their actual events.

- Show conversion rate, the drop-off step, how to click into the users who dropped off, and tie it back to cohorts.

- If the data supports it, show correlation analysis. ("Users with property X convert 2x better.")

<CalloutBox icon="IconInfo" title="Make it interactive" type="fyi">
For smaller audiences (~10 people), encourage attendees to build an insight themselves by prompting PostHog AI or clicking through the UI. Try: "Show me a funnel from page_view to sign_up to first_project_created in the last 30 days." For larger groups, this gets chaotic – demo it yourself and save the hands-on exercise for Session Replay.
</CalloutBox>

#### Session Replay (15 min)

Connect Session Replay to the funnel you built. Show the numbers, then show the human behind the numbers.

- Mention the filters: by event, by person property, by error, feature flag, rage clicks, console logs. Plant the seed that PostHog products all work well together.

- Show how to create and save a playlist.

<CalloutBox icon="IconInfo" title="Make it interactive" type="fyi">
Ask the audience to build a Session Replay filter using PostHog AI or the UI.
</CalloutBox>

- End this portion of the training by explaining AI session summaries. Show the real example from your prep work.

#### Dashboards (10 min)

- Take the insights you built and save them to the starter kit dashboard.

- Show sharing, date range controls, and pinning.

- Mention dashboard templates for teams that want something pre-built.

- Show subscriptions: schedule a weekly dashboard email to their team. (Single best way to keep PostHog in people's inboxes without any TAM effort.)

#### Quick overview of what else exists (5 min)

Don't demo any of these. Name them so the room knows what's available and that they're tied to events.

- Feature Flags and Experiments, including no-code web experiments (product + eng)
  - Change your app and see the impact on Product Analytics data
- Web Analytics dashboard (marketing)
  - Understand who is visiting your site, where they're coming from, whether they're converting, and if they become active users
- Surveys (product + marketing)
  - Collect qualitative feedback by triggering in-app surveys based on user actions
- AI Observability (teams building AI features)
  - Understand how people are interacting with your LLM-based features
- Error Tracking and Logs (engineering)
  - Capture errors as events so that you can see how exceptions are influencing user behavior
- Data Warehouse and SQL editor (data / power users)
  - Query other data, such as prod dbs or Stripe transactions, alongside your Product Analytics data
- MCP server (engineering teams using AI coding tools)
- CDP & Workflows

#### Q&A (15 min)

Open floor. If nobody asks any questions, mention some of the below examples as commonly asked questions. This may make people feel more comfortable.

- "How do I filter out internal users?" – Point to the [tutorial](/tutorials/filter-internal-users). Top-10 docs page for a reason.

- "What's the difference between Web Analytics and Product Analytics?" – Web Analytics is the pre-built dashboard for high-level metrics. Product Analytics enables custom insights for deeper questions.

- "Can I share this with people who don't have PostHog access?" – Yes. Subscriptions, embeds, PNG exports.

- "Is it possible to group related events and analyze them as one?"

- "Do I need to involve engineering every time I want to track a new event?"

### After Session 1

- Drop a screenshot and a link of the dashboard into the shared Slack channel within 24 hours. Tag the team lead.

- Send a follow-up with links to the three or four most relevant docs or tutorials based on what came up in Q&A.

- Send the MCP setup and share a Loom video of accessing PostHog data from Claude or ChatGPT.

---

## Session 2: Pick your track

**Duration** - 60 minutes (40 min content, 15 min Q&A, five min buffer).

Offered as two tracks. The customer picks one, or runs both if they have the headcount. Schedule it two to four days after Session 1.

Session 2 is optional. Hype it up, but don't treat it as a dealbreaker. If a customer only does Session 1, they're still in solid shape.

### Track A: Product + engineering

**Audience** - PMs, engineers, data scientists. Anyone who ships features.

**Deliverable** - A live feature flag targeting a real user segment, plus a draft experiment with a defined hypothesis.

#### Feature Flags (15 min)

The gateway to Experiments. Nail this first.

- Create a flag together targeting a real segment (beta users, a specific country, a percentage rollout).

- Walk through the lifecycle: create, roll out to X%, check analytics, roll to 100% or kill it.

- Briefly cover multivariate flags, payloads, early access feature management.

- For engineering-heavy rooms: mention local evaluation and bootstrapping. These are top docs pages because engineers want flags that resolve fast on the client.

#### Experiments (10 min)

Start from a hypothesis, not a feature. Ask the room: "What's something you're debating shipping right now?"

- Set up a draft experiment: hypothesis, primary metric (a funnel or trend), control and test variant.

- Walk through how to read results. When to call it. Use a real experiment with good data.

- Mention no-code web experiments for quick wins that don't need eng work.

#### AI Observability (10 min)

Big for any team building AI features. Clustering in particular can provide insights that are otherwise hard to come by.

- Show what gets captured automatically: conversations, token usage, cost per model, latency, error rates.

- Walk through a generation: input, output, tokens, cost.

- Show traces for multi-step LLM workflows.

- Connect it to Session Replay: "here's the replay of a user interacting with your AI feature, alongside the trace."

If they're not building AI features, skip this. Spend the time on Feature Flags and Experiments instead.

#### MCP

- Make sure everyone who wants to use the MCP server has either set it up already or knows where to find the docs.

- Ask for a volunteer to try using MCP to create a feature flag. "Create a feature flag called 'new-checkout-flow' with 20% rollout targeting users in the US." For teams already using AI coding tools, this will probably be the single biggest takeaway from the entire training.

#### Bonus topics if time allows

- **Group analytics** - Account-level analysis for B2B products (setting up groups, group properties, group-based flags). This is the most important bonus topic for B2B customers – if the customer sells to businesses rather than consumers, prioritize this over the others.

- **Error Tracking** - Auto-captured errors, stack traces, connecting errors to replays

- **Data Warehouse** - SQL Editor and bringing in data from other sources

### Track B: Marketing + growth

**Audience** - Marketing, growth, content, demand gen. Anyone who cares about acquisition and conversion.

**Deliverable** - A Web Analytics dashboard configured for their site, plus a live survey draft targeting a real user segment.

#### Web Analytics (15 min)

- Walk through the pre-built dashboard: visitors, bounce rate, top pages, traffic sources, devices.

- Marketing analytics: UTM tracking, channel attribution, entry/exit pages.

- Web vitals: page load performance. (Matters for SEO, matters for ad spend efficiency.)

- Clarify the relationship with Product Analytics: Web Analytics is aggregate and pre-built, Product Analytics is custom and user-level. Same data, different lenses.

#### Advanced funnels for marketing (10 min)

Build on what they learned in Session 1, applied to marketing use cases.

- Funnel from landing page visit to signup (or whatever their conversion event is).

- Break down by UTM source to show which channels convert best.

- Correlation analysis: what properties predict conversion?

- Time-to-convert: how long from first visit to signup?

- PostHog AI moment – "why are users dropping off between step 2 and 3?"

#### Surveys (7 min)

- Create a popover survey targeting a real page or user segment.

- Targeting options: URL, user properties, event triggers, device type.

- Question types: open-ended, rating, NPS, multiple choice.

- Mention response limits, scheduling, custom appearance.

- PostHog AI moment – summarize responses using AI.

#### Session Replay for marketing (5 min)

- Filter replays to users from a specific traffic source or landing page.

- Show rage clicks and dead clicks on key conversion pages.

- "Watch three replays of users who hit your pricing page but didn't sign up" is a strong closer for marketing audiences.

#### Workflows (3 min)

- Reach out to users at the right time based on their behavior.

- Show templates.

### After Session 2

- Follow up on any unanswered questions. Share docs to anything that piqued their interest.

- Reach out to anyone that was invited but didn't join. Share some of the most interesting learning / Q&A topics.

---

## If there's time, show how we use PostHog at PostHog

Real examples from our own work make PostHog use cases more concrete for customers. If there's time, spend a few minutes on how we use PostHog ourselves. Pick the example closest to the customer's use case, and show how they could copy it and adapt it to their own workflow. The goal is a starting point they take and own from there.

- **Team skills.** Our customer-facing teams keep their repeatable workflows as [skills](/docs/skills) in PostHog. Every teammate's agent loads them through the MCP. One prompt like "Set up the flag friction watch for me" runs the same steps for everyone. *For them:* turn the workflow the team repeats most, like a weekly metrics update, into a team skill.
- **Scouts.** [Scouts](/docs/self-driving/scouts) watch every customer account we manage. When something needs a human, like a struggle on the billing page, an unexplained usage drop, or a new admin, they create a task for the account owner. Every scout is a skill, so its instructions are readable and editable. *For them:* pick one thing they check by hand today and make it a scout. [Scout examples](/docs/self-driving/scout-examples) has patterns that work across industries.
- **Notebooks.** Our onboarding team runs an [account audit prompt](/handbook/scaled-customer-success/conversations-playbook#checking-in) on a customer's account. The agent writes its findings as a notebook in that customer's own project, so everyone on their team can read it. *For them:* have their agent write recurring analysis, like a weekly review of a key funnel, to a notebook the whole team can open.

And I know it's obvious, but don't show other customers' data during this portion. All these examples should work without needing to drill down into specific customers.

---

## Engagement tips

### For the "too busy" crowd

**Offer a 15-minute micro session.** If someone reschedules twice, don't push. Offer to screenshare and build one thing while they watch. Low commitment, high value. Most people who do a micro session rebook the full one.

**For $80k+ customers who are in-office** – pitch a half-day onsite. Frame it as "we'll sit with your team and build your analytics stack together." Informal one-on-one time at someone's desk is worth 3x a scheduled Zoom.

### Gather feedback with Surveys

Set up a PostHog survey targeting training participants after each session. This does two things: it collects real feedback on the training, and it shows attendees a live example of Surveys in action on themselves. Good dog-fooding moment.
