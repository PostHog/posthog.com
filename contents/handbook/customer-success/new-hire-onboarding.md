---
title: New starter onboarding
sidebar: Handbook
showTitle: true
---

Welcome to the PostHog Customer Success team! We only hire about 1 in 400 applicants, so you've done well to make it here!

Onboarding here is mostly self-serve - we won't sit you in a room for training for two weeks, and unlike a lot of companies, we'd prefer you get up and running with your book of customers quickly. If you're not sure who's supposed to make something below happen, the person responsible is almost certainly you.

Below is a rough plan for your first month - use it as a guide, not a contract. The handbook itself is a work in progress, so you'll find gaps as you ramp up, things you needed to know that weren't written down. That's normal, and when you find a gap your job is to fill it in so the next person has it easier.

## General advice

A few things every recent joiner has run into:

- Everyone will seem to know everything. They've just been here longer. Asking in public is the culture working, not you falling short.
- It won't all stick, and it's not supposed to. Onboarding is an info dump - the goal is knowing where to look things up, not remembering it all.
- Breadth beats depth early. Don't build a big write-up per account you'll never reopen - a shallow pass over your whole book serves you better in the first weeks.
- Don't let product knowledge get in the way of jumping in. You will learn fastest by working with your customers. Be the driver and start building relationships and solving customer requests.

## Week 1 – how we talk about PostHog

This week is about getting set up and learning how we talk about PostHog. You'll feel extremely unproductive, and that's fine - the aim is to set yourself up for in-person onboarding in Week 2. Read everything you can, work through the product fundamentals, and come to Week 2 with questions we can work through together.

**Focus on:**

- Setting up the day-to-day tools you'll be using - <PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts">Customer analytics</PrivateLink> (with your [Google account connected](/handbook/growth/sales/sales-and-cs-tools#connect-your-google-account-to-customer-analytics)), our [canonical call stack](/handbook/growth/sales/sales-and-cs-tools#our-canonical-call-stack) (Zoom, Gong, and Granola), Slack, and Metabase. See [sales and CS tools](/handbook/growth/sales/sales-and-cs-tools) for set-up, and start copying other CSM's views and automations (or even better, build your own!)
- Joining the `cs@posthog.com` [Google Group](https://groups.google.com/a/posthog.com/g/cs/about), as well as either the [North America](https://groups.google.com/a/posthog.com/g/team-csm-north-america) or [EU](https://groups.google.com/a/posthog.com/g/cs-eu) group depending on your location. They're self-serve, and it's how you get the emails that go out to the CS teams. Don't mark them as spam, Google will quietly unsubscribe you.
- Adding your GitHub handle to your region's sprint workflow YAML in the private `company-internal` repo, so you're assigned to the weekly `[SPRINT] Customer Success` issue where you post your retro and plans.
- Reading the [CS](/handbook/customer-success/customer-success) and [sales](/handbook/growth/sales/overview) sections of the handbook.
- Preparing your PostHog demo for in-person onboarding (30 minutes, you set the context!).
- Picking a recent customer call on Gong to watch, and asking team members to add you to as many of their live calls as you can - the goal is exposure to how we talk about PostHog and how we talk to customers. Best way to do this is check folks' calendars and just ask to join calls that work with your schedule. Duplicate the invite onto your own calendar and give the host a heads up that you're joining.
- Meet with a couple of CSMs, and some teammates from the other GTM teams (sales, product-led sales (TAMs), new business (TAEs), onboarding, and RevOps) to learn how they approach the role and how each team works with CS.
  - Schedule a 1:1 chat with a [forward deployed engineer (FDE)](/teams/forward-deployed-engineering) to learn what the FDE team does, when to bring them in on your accounts, and how to work together. Before the chat, read the [FDE overview](/handbook/forward-deployed-engineering/overview) so you can come with questions.
- Nailing the product fundamentals - use the [framework](#learning-posthog) as a guide. For hands-on exercises, the [onboarding exercise](/handbook/customer-success/new-hire-onboarding-exercise) gets you familiar with the PostHog product, and the [HogLabs](https://github.com/PostHog/hoglabs-gtm) with implementing it. 
  - [Events](/docs/data/events), [persons](/docs/data/persons), and [product analytics](/docs/product-analytics) are the foundation for everything else - start here.
  - [Session replay](/docs/session-replay), [feature flags](/docs/feature-flags), and [experiments](/docs/experiments) are the next priority. They're PostHog's most mature products with the most overlap with everything else. But let your book guide you - if your customers are all-in on [error tracking](/docs/error-tracking), [logs](/docs/logs), or [AI observability](/docs/ai-observability), that's an opportunity to go deep early.
  - Learn how to use the [MCP](/docs/ai-engineering) across all products. This is increasingly how customers will interact with PostHog.
- Exploring Slack. We're public by default, so Slack is one of the richest resources you have. You'll find outreach messages that worked, prior conversations with customers, PostHog history on decisions like pricing changes, and context that didn't make it into the handbook. Channels to join from day one: #team-customer-success (ask questions here by default), #group-cs-sales-support, #team-product-led-sales, #closed-won, #sales-alerts, #spike-detector, #project-managed-customers-consolidated-scouts, #customer-churn, and your local city/country channel. For #spike-detector, ask your team lead to add you and tag you as owner on your accounts.
- Get your AI investigation setup running early - Claude Code and the MCPs. It quickly becomes a go-to for digging into accounts. Clone [PostHog/posthog](https://github.com/PostHog/posthog) too, so Claude Code can read the code behind a customer's problem. Some tips can be found in the [developing locally guide](/handbook/engineering/developing-locally#cloning-the-repository).
  - Read [staying sharp](/handbook/customer-success/staying-sharp) before you start handing work to your agents.

**How to think about each product.** As you go through the fundamentals, for each product you're trying to be able to answer:

- The value add - why a customer would care
- Common use cases to demo
- How it's implemented and implementation quirks worth knowing
- Signs of poor implementation
- How it works alongside other PostHog products
- How to get value out of it
- What you can do with the MCP

## Week 2 – in-person onboarding, your customers

In-person onboarding typically happens this week (3-4 days led by your team lead). You'll have had your book of customers for a few days by now, and you'll work through how to prioritise it, start digging in, and see how all the systems we use come together.

**Focus on:**

- Walking through your book of business with your team lead - prioritisation, where to start, who to reach out to first.
- Digging into individual customers - what they're using, where they are in the lifecycle, any open issues, recent conversations.
- Demo practice and feedback.
- Seeing how the systems we use (Customer analytics, PostHog data, PostHog Support) come together day-to-day.
- A no-stupid-questions session - bring everything you've been wondering about from Week 1.
- First look at signals - what the Customer analytics tags (like `churn risk`) and the renewal alerts in #sales-alerts are, how the team uses them. You won't be confidently responding to them yet, but that comes over the rest of the month.

## Weeks 3–4 – start working with your customers

This is when you start working with your customers. Reach out, take the first calls, pick up the questions that come in, and start figuring out what each customer needs from you. You'll learn more about the product as you go, but the main thing in these weeks is starting to be helpful to your customers.

**Focus on:**

- Reaching out to customers in your book to establish contact, scheduling handovers for any coming from existing owners. [Getting started with customers](/handbook/customer-success/getting-started-with-customers) covers the playbook for early outreach and intro calls.
- Picking up customer questions and tickets as they come in - this is where the bulk of customer work happens. See [handling customer issues](/handbook/customer-success/handling-customer-issues) for how tickets flow.
- Evaluating implementations as you go - is the customer set up well, are they getting value? The [basic implementation review](/handbook/customer-success/foundation-check) and [health check](/handbook/customer-success/health-checks) are the structured ways to do this.
- Refining your demo with each conversation.
- Starting to respond to signals on your book - what triggers your attention, what's the right next move? You'll feel confused at first, and that's fine, the goal is to start building a feel for it.

**Ship your first handbook PR.** Somewhere along the way you'll find a gap or mistake in the handbook, or want to add a new page entirely. Write it up and open a PR. The point isn't the PR itself, it's that the handbook only stays useful if everyone adds to it. Not knowing something isn't a failing, but leaving it undocumented for the next person is.

## What good looks like at the end of week 4

This is the bar for end of month 1, and it's what your team lead is looking at during your first check-in. During probation your team lead gets an automated [30, 60 and 80-day check-in](/handbook/people/onboarding#306090-day-check-ins) form. At each one they are working with you to make sure you are ramping up as expected. The benchmarks in this section and the next are the concrete things we compare against. We'll go through them during in-person onboarding and again at each check-in, so nothing here should come as a surprise. If you're behind on something, say so early. It's much easier to fix at day 30 than day 80.

**You have a clear read on your book:**

- Who's responsive and who isn't
- Who you'd build a strong relationship with
- Who knows you're there
- Where the expansion opportunities sit

**You're up and running with customers:**

- Reached out to every customer in your book of business, and have at least one customer call booked
- Investigating and handling tickets and customer questions across the products your book uses, with help when needed - dig into the problem yourself before escalating
- Doing demos for those products
- Evaluating customer implementations and seeing where to improve them
- Understanding how pricing works and the levers you have for cost optimization

**You're working with signals.** You know what the signals are and have a sense of how to prioritise and work through them.

**You're contributing to the team.** You're an active voice in sprint planning, account review and team meetings - asking questions and sharing what you're seeing, not just observing. You're posting wins, learnings, opportunities for feedback, and anything else valuable in our shared channels. You were hired because we think you can improve our team, so don't be afraid to share opinions and approaches.

## Month 2 and beyond

**By the end of month 2 (60-day check-in):**

- Over half of your book has replied to you in some form
- Delivered a strong demo - a practice run with the team or a real one - and taken on the feedback from your demo sessions
- Saved your first 'we're going to churn' - it's going to happen, but you're going to save them!
- Owning technical issues on your own - independently working with your entire book to solve tricky technical problems with minimal assistance
- Focusing strategically on your customers - engaging with accounts based on risk and growth opportunity, not just reacting to tickets and signals

**By the end of month 3 (end of probation):**

- All but a few accounts have replied, and for the ones that haven't you know why and what you're doing about it
- Picked a [quarterly goal](/handbook/customer-success/how-we-work) with your team lead and know how you'll measure it
- On track to consistently hit your retention targets
- Actively influencing the way we work - you've suggested and made changes to our systems and processes that enable you and the team to do the job better
- Picked and merged your first product PR: small, tied to a customer request or an outcome you want to move, and the owning team knows it's coming. See [shipping product changes](/handbook/customer-success/shipping-product-changes) for details. This is a goal, but not a requirement!
- Think about customer health scores and add/change anything you learn here

## What to Avoid

While you're ramping up, here are some common mistakes we often see new joiners make in their first few months:

- **Skimming the surface of your accounts.** [Discovery calls](/handbook/customer-success/getting-started-with-customers#3-your-first-call) stay at "anything we can help with?", your outreach is an introduction with no value, and your account read is whatever Claude said, pasted forward without checking the data behind it. PostHog CS is about going deeper than a typical account manager, and providing tangible value to customers based on their use case. Aim to understand how each product is implemented, how your customer is using it, and what value they're getting out of it. [The levers we have](/handbook/customer-success/customer-success#the-levers-we-have) are a great reference, and you should be familiar with all of them.

- **Polishing instead of shipping.** Researching and understanding a problem is great, but don't let the pursuit of perfect get in the way of good enough. Try to get a problem at least 60% of the way there before [reaching out to a customer](/handbook/customer-success/getting-started-with-customers#2-reach-out), but don't wait for 100%, it's often not worth the work. Quiet customers [act on tips without ever replying](/handbook/customer-success/engaging-unengaged-customers#steady-drumbeat-of-usage-specific-tips), so a message you didn't send is value you withheld.

- **Being a better support ticket.** Your week is driven by whatever lands in Slack and PostHog Support, and you never talk to an account unless something is broken. The loudest customers find us anyway, but the quietly struggling ones don't, and those are the ones that churn. [Investigate your book](/handbook/customer-success/getting-started-with-customers#4-ongoing), and use our [health tracking](/handbook/customer-success/health-tracking) and [churn signals](/handbook/customer-success/churn-reasons) to find risk and proactively address it.

- **Being content with one champion.** One great contact always replies, so you stop looking for anyone else, and the PM or data team never learns you exist. [Champion leaves](/handbook/customer-success/churn-reasons#champion-leaves) is one of our most common churn reasons. Cast a wide net from day one and [keep working with new people and departments](/handbook/customer-success/lifecycle-csm#stage-2-establishing-trust).

## Learning PostHog

PostHog has a lot of products, and you can't learn them all upfront, so trying to will just frustrate you. The lenses in Week 1 are the bar for each product you do learn. This section is how to figure out which products to focus on, how to get hands-on, and what to do when you hit something you don't know.

**Find out the products your customers are using.** Once you have your book of business, open each account in <PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts">Customer analytics</PrivateLink> and check its usage tab. There's no point going deep on session replay initially if none of your customers use it, so use your book to guide what to prioritise first.

**Start with the foundations, then focus on what your book uses.** Events, persons, and product analytics are useful regardless of who your customers are. Session replay, feature flags, and experiments are the next priority - they're PostHog's most mature products and have the most overlap with everything else. Past that, prioritise the products that show up most in your book, that keep coming up in customer conversations, and that have expansion opportunities. Implementation, billing, and MCP are worth learning alongside all of the above.

**If you learn better by doing, check out the [HogLabs](https://github.com/PostHog/hoglabs-gtm).** It's a self-contained course on implementing PostHog: create a PostHog project, instrument a small app from zero, and use product analytics, session replay, feature flags, and experiments on data you generated. Then the lab will break your implementation using failure modes from [health checks](/handbook/customer-success/health-checks) and the [basic implementation review](/handbook/customer-success/foundation-check), and you diagnose each one and draft the reply you'd send. The lab is modular, so you can do just the foundations, or explore sections based on what your customers use.

**When you hit something you don't know:**

- Read the [docs](/docs)
- Search Slack — you'll find that someone might've already asked the same question or documented the answer in a thread
- Post in #team-customer-success

Below is a per-product reading list to work through - the reference you come back to when you need the detail. Add and modify as you go - products are added frequently and the list goes out of date fast.

### Product analytics
1. [Quick primer on Product analytics](https://www.loom.com/share/645de3987e4947ba8164b4d7b7cc719b?sid=ae5f8a50-dc56-4cc4-93d5-d398b398d5a0)
2. [Creating insights](/docs/product-analytics/insights):
   - Trends, Funnels
   - User Paths
        - Wildcard groups
        - Path cleaning Rules
   - Retention, Stickiness, Lifecycle
   - How to [filter out test users](/docs/product-analytics/trends/filters#filtering-internal-and-test-users)?
3. Persons
   - What are [persons](/docs/data/persons) and how are they created?
   - [Identify()](/docs/product-analytics/identify)
   - [identified vs anonymous events](/docs/data/anonymous-vs-identified-events)
   - Pricing
4. [Groups](/docs/product-analytics/group-analytics) – what is it? what is the use case? how is it charged?
5. [Session replay](/docs/session-replay) – masking, cutting costs, filtering
6. [Toolbar](/docs/toolbar) – [heatmaps](/docs/toolbar/heatmaps), [actions](/docs/toolbar/create-toolbar-actions)

### Implementation
1. How is PostHog implemented?
2. [Autocapture](/docs/product-analytics/autocapture) – how do you customize autocapture? How do you leverage autocapture?
3. What are [custom events](/tutorials/event-tracking-guide#setting-up-custom-events)? How do you set [custom properties](/tutorials/event-tracking-guide#2-properties)?
4. What is identify? How do you set custom [person properties](/docs/product-analytics/person-properties)? How do you [merge users](/docs/product-analytics/identify#how-to-merge-users)? What is alias?
5. What are groups? How do you set group properties?
6. What are cohorts? How do you [create cohorts](/docs/data/cohorts#how-to-create-a-cohort) ([static and dynamic](/docs/data/cohorts#static-and-dynamic-cohorts))? How are they different from groups?
7. Projects, organizations and access controls
8. More advanced use cases:
    - [Cross-domain tracking](/tutorials/cross-domain-tracking)
    - [reverse proxy](/docs/advanced/proxy)
    - cookie consent (EU)

### Billing
1. [How to estimate costs](/docs/billing/estimating-usage-costs)
2. [Pre-paid credits](/docs/billing/pre-paid-plans)
3. [Billing Limits](/docs/billing/limits-alerts)

### Feature flags
1. [Creating](/docs/feature-flags/creating-feature-flags) and using them in code
    - How do I ensure flags are loaded before capturing any events?
    - Can you evaluate feature flags using properties that haven't been ingested yet?
2. Locally testing feature flags [using toolbar](/docs/feature-flags/testing#method-3-use-the-posthog-toolbar)
3. Insights based on feature flags:
    - Some users have access to a beta feature. How do I filter insights for these users?
4. [Local evaluation](/docs/feature-flags/local-evaluation)
5. Client-side bootstrapping
6. [Troubleshooting](/docs/feature-flags/common-questions)

### Experiments
1. [Creating an experiment](/docs/experiments/creating-an-experiment) from PostHog UI
2. Understanding MDE, [primary metrics, secondary metrics](/docs/experiments/metrics#primary-and-secondary-metrics), interpreting results
3. [Traffic allocation](/docs/experiments/traffic-allocation) - configuring it and validating it. What are some reasons why 80/20 split may not be an 80/20 split?
4. Returning users: user sees variant A in session 1, does not convert; user sees variant B in session 2, does convert
    - Does this happen? Can the same user see different variants in different sessions? If so, how does this affect the results?
5. [No-code web experiments](/docs/experiments/no-code-web-experiments)
    - Implementation requirements
    - Landing page experiments – how to deal with flickering of content when page is first loaded?

### AI Observability
1. [Implementing with your LLM SDK](/docs/ai-observability/basics)
    - Privacy options
2. Generations vs traces vs spans vs sessions
3. [LLM Cost Analysis](/docs/ai-observability/calculating-costs)
    - How do we accommodate custom LLM pricing?
4. [Insight analysis](/docs/ai-observability/dashboard)

### Error tracking
1. [Implementing error tracking](/docs/error-tracking/installation)
3. [Stack traces](/docs/error-tracking/stack-traces)
    - Uploading source maps
    - Releases
4. [Exceptions vs issues](/docs/error-tracking/issues-and-exceptions)
    - What is a fingerprint?

### Other products and features
1. Platform packages (Boost/Scale/Enterprise/Teams)
2. [Data pipelines](/docs/data-pipelines)
    - Sources
    - Destinations
    - Transformations
3. [Surveys](/docs/surveys)
    - How surveys works with feature flags/experiments
4. [Workflows](/docs/workflows)
5. [Logs](/docs/logs)
6. SPA (single page apps)
7. API

## Alerting setup (for team leads)

Your team lead assigns you as the CSM on your accounts in <PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts">Customer analytics</PrivateLink>. The alerts follow that assignment, so there is no separate automation to join:

- Support tickets from your accounts get your `csm_` [tag](/handbook/support/posthog-support#customer-and-account-tags) automatically, so support knows who to reach out to.
- The renewal workflow pings you in #sales-alerts 3 months before a contract ends. Join that channel.
