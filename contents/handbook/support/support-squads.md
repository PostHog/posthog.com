---
title: Support squads
sidebar: Handbook
showTitle: true
---

Our team is responsible for the support experience our customers receive. This means tickets, but also increasingly the quality of support customers receive via AI, and the tools and processes our team depends on.

As the team has grown, an 'everyone does a bit of everything' approach hasn't scaled. Squads are how we split the team up to focus on different parts of what makes support at PostHog great.

Every support engineer is in one squad. Squads are a split within the support team rather than separate teams, but they work a lot like PostHog's [small teams](/handbook/company/small-teams). They do their own quarterly and sprint planning, set their own goals, and drive their own direction. Squads are based on a shared goal, not timezone.

## Our squads

| Squad | What it's for | Who's in it |
| --- | --- | --- |
| [AI support quality](#ai-support-quality) | Make getting support through PostHog AI good, and the handoff to a human smooth | <TeamMember name="Steven Shults" photo /> <TeamMember name="Xander Jones" photo /> <TeamMember name="Alin-emanuel Cîciu" photo /> |
| [Proactive support](#proactive-support) | Reduce how often customers need to contact us at all | <TeamMember name="Kyle Swank" photo /> <TeamMember name="Christian Rafferty" photo /> |
| [Support tooling](#support-tooling) | Build and run the tools support works in, and shape how customers receive human support | <TeamMember name="Ben Lea" photo /> <TeamMember name="Chris Shine" photo /> <TeamMember name="Phillip Ramirez" photo /> |
| [Accounts and billing](#accounts-and-billing) | Make billing and accounts something customers rarely need to contact us about | <TeamMember name="Eleftheria Trivyzaki" photo /> <TeamMember name="Ben Haynes" photo /> |


### AI support quality

Around a third of PostHog AI conversations are support questions, and more customers now ask their own agents for help through the PostHog MCP server. This squad looks after the quality of those answers, and makes sure that when a human is needed, the handoff is a good experience for the customer and gives us the context we need to provide great support.

The squad works on:

- How we identify support conversations among everything else people ask PostHog AI
- How we evaluate them: what good looks like, and how we label and review them
- When and how PostHog AI hands off to us, and what we get when it does (the original question, what was tried, who the customer is)
- What these conversations tell us about customers who never write in: common questions, things that are unclear in the app, and skills that need improving
- How well the MCP server helps customers' own agents find the right answer when they ask PostHog questions
- Getting what we find fixed, either by the SMEs for that area or by the product team that owns it

Works closest with: the PostHog AI and Self-Driving teams. We're their expert users and the voice of the customer, not the people building PostHog AI.

### Proactive support

Most customers will never have a CSM. This squad gives them some of what a CSM would: someone noticing when something is broken and helping them fix it before they need to ask. It also looks at the tickets that already come in and asks which of them shouldn't need to exist. In a way, it's the "how do we make support redundant" squad.

The squad works on:

- Finding where we can fix something for customers, or reach out to help them fix it themselves
- Proactive tickets: items in our queue for things that are already broken, which the customer doesn't see until we reach out
- Deciding what's worth reaching out about. Not every error deserves a ticket, and some customers find outreach invasive, so we start low-touch: a bug we've fixed, an error that's resolved
- When the same problem keeps coming up, getting the product to fix it or warn customers in the app, rather than reaching out one by one (like SDK doctor, which already flags out-of-date SDKs)
- Working with SMEs on proactive ideas in their area
- Using account health and other customer data to decide how we work and when to reach out

Works closest with: product teams, Customer Success, and Scaled Customer Success.

### Support tooling

Support runs on our own tools, HogDesk and PostHog Support, and some of the team already work MCP-first. This squad owns those tools and how we use them, and leads the bigger projects on them, so tooling isn't something people squeeze in around tickets.

The squad works on:

- Our workflows and ops: how SLAs get applied, how triage, tagging, and routing happen, and spam and injection checks
- Our internal tooling: HogDesk, how we use PostHog Support, incident tooling, and the AI spend that goes with them
- The PostHog Claude plugin, as a tool for us first
- How customers receive support from a technology point of view: email, the widget, tickets, and support via MCP
- Imagining what we should build next

Works closest with: the Conversations team. We give feedback, test and open PRs where it makes sense. What PostHog Support becomes for customers is their call.

### Accounts and billing

This squad answers every billing and platform features question that comes in: bills, invoices, refunds, logins, platform settings, roles, and memberships. This is one of the biggest areas of our queue, and it works very differently from the other queues. Like every squad, this one is about what happens outside the queue too: understanding that volume and getting rid of as much of it as we can.

The squad works on:

- Making billing, logins and account settings frictionless, so customers don't need to write in
- Understanding what's coming in, why, and what grows with account size
- Spotting the signs that a customer is about to write in, and fixing it for them first
- Making bills and invoices easier to understand
- Making routine requests self-serve where it makes sense, without losing the chance to help customers understand what went wrong and how to avoid it next time
- What onboarding in the product tells new customers about billing, billing limits, and managing their account

Works closest with: the Billing and Platform features teams. Pricing and how billing works are the Billing team's call; we bring them what customers are telling us.

## Where the lines are

The squads overlap on purpose, so it helps to know who owns what:

- **Anyone can be proactive, but how outreach works sits with Proactive support.** If the AI support quality squad spots customers we should reach out to as part of their day-to-day work, they just do it. If it's outreach we want to automate or repeat, they work with Proactive support on how it fits into the proactive model.
- **Accounts and billing does proactive work for billing.** Proactive support looks at the whole product; Accounts and billing does the same for billing and platform features. Where they meet, the two squads work it out together.
- **If an account has a CSM or TAM,** they should generally own the outreach where possible.
- **Support tooling and AI support quality both work on the MCP server, from different sides.** Support tooling owns how customers receive support from us through it, including what our replies look like when they arrive in their own AI tools. AI support quality owns how well it helps customers' agents find the right answer when they ask questions themselves.
- **Tickets still go into the queue like always.** They're handled on an SME basis, not by squad.

## How to work in a squad

### Owning a direction

Each squad owns its direction: looking at its area as a whole, deciding what's best, and driving the changes. It works the same way that PostHog's small teams own their products. They share concepts where they overlap and fix things all over the product, but each one drives its own direction. It also stops us ending up with different versions of the same idea built in different ways.

Most of what a squad builds gets used by the rest of the support team or people we work with, so treat them like customers. Talk to them early, while their feedback can still change your direction, including people who work differently to you. You don't need everyone's sign-off to start, though. Ship something small and let people tell you what's wrong with it.

Owning a direction doesn't mean nobody else gets a say. Feedback, ideas, and PRs are welcome on pretty much anything, whether that's a comment in Slack, something written up, or "here's a PR I made to do this thing." For anything bigger, get the squad on board first, since it'll belong to them. If you're interested in where another squad is going, read their sprint or planning notes, or show up! The squad listens to feedback and suggestions, then makes the call. Usually that's "great, let's merge it" or "let's fit what you need into what we're already building." Sometimes it might be "no, we're going a different way, because…"

Most of your time and energy outside tickets goes on your own squad. Every squad has important work to do, and big projects only move if squad members focus there. We put people in the squad they're most passionate about, and we trust every squad to make great decisions for the whole team.

### Squad time and the queue

The queue comes first. Squad work is real work, though, and ticket pressure is what has stalled squad projects before. Each squad agrees with <TeamMember name="Abigail Richardson" photo /> how it protects squad time, based on the work it's doing: a ticket-free day each week, taking turns to go fully off tickets for a sprint, or something else. Whatever the squad picks, the queue still gets covered.

### Quarterly goals

Squads don't reset each quarter, but their goals do. Each quarter every squad sets one overarching goal, and everyone in it has their own goals within that. If you finish yours, there's always more to pick up from the squad's direction.

### Support all hands

Once a month, the whole support team gets together for 30 minutes to share what the squads are working on. It's on the first Friday of the month, and the agenda is always the same:

- News, hiring, and numbers (5 minutes)
- Squad demos (5 minutes each)
- Open floor (5 minutes)

Demos don't need to be finished work. Showing something early means the rest of the team can tell you what they think while there's still time to change it.

We record every one and share it in #team-support, so you can catch up if you can't make it.


## Squads and SME areas

You're in one squad and one [SME](/handbook/support/support-smes) group. They're different things:

| | Squad | SME area |
| --- | --- | --- |
| What it's about | Where support is going | Knowing a product area deeply |
| What you do | Projects that change how we support customers | Tickets in your area, product team relationships, and PR contributions in those areas |
| How long it lasts | Stays the same across quarters | Changes as product areas change |
