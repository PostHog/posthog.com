---
title: Engineer who hates AI? Consider sales.
date: 2026-12-22
author:
  - ian-vanagas
showTitle: true
rootpage: /blog
sidebar: Blog
hideAnchor: true
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/hate_ai_consider_sales_07ba4e320d.png
featuredImageType: full
category: Inside PostHog
tags:
  - Inside PostHog
---

Engineers have basically undergone a role change without being told. They have the same title but the responsibilities and day-to-day have completely changed. 

For many, the job has gone from writing code to managing agents and reviewing code. Many find this shift much less enjoyable.

Given this, is it so unreasonable to consider another profession? You might scoff, but one we think you should consider is customer-facing work, aka sales. 

## Salespeople solve problems too

Ask many engineers why they like their job and they'll tell you "I like solving technical problems." Turns out sales has a lot of these problems too. 

On an average day, a technical salesperson might need to figure out:

- **The customer's real issues and how the product solves them.** This starts by understanding those issues, asking good questions, building a model of the customer's product, business, and organization. It then requires knowing your product use cases, best practices, and communicating how it can help. 

- **Architecture questions with no right answer** like how to keep state in sync between frontend and backend for user identity and sessions, where data should live, or event schema ownership.

- **Customer implementation issues.** Some are as easy as "upgrade your SDK," others require looking at the code alongside them, and sometimes, this reveals real bugs. 

- **Why a customer's bill has doubled, and how to bring it down without losing what's valuable.** <TeamMember name="Leonhard Prinz" photo showOnlyFirstName /> once cut a customer's spend by 60% by fixing their feature flag setup. Salespeople often find events no one is using and help customers lower their bill by dropping them.

- **Regulations, data residency, and privacy.** Does it matter where data lives if no personal data is sent? How do we handle PII? What does it mean to be a collector versus a processor?

- **Growth forecasting.** How to structure a deal for fast-growing startups, large renewals, and those potentially adopting more products to align both customer and company goals.

These problems also happen across many types of businesses, products, and software stacks. You might start your day talking to a large enterprise who can't use AI and end it talking to a hypergrowth AI startup. 

Better still, the feedback loop is fast. You're not waiting hours (or days) to get your PR green, merged, and available for everyone. You tell people a potential solution and know within that conversation if it's right or not. 

Engineers are in a great spot to do this because they've lived through it before. They have experience being on the other side, working through these problems, and implementing solutions.

## There are a lot of misconceptions about sales

We're talking tech sales here. It's not cold calling people, going door-to-door, or chatting over cocktails and steak dinners.

At PostHog, we have account executives, account managers, customer success managers, and business development reps. All of them are technical, and many of them were actually engineers:

- <TeamMember name="Will Wearing" photo showOnlyFirstName /> started in door-to-door sales (ironic), learned to code, and spent five years as a product engineer before becoming a technical account manager at PostHog.

- <TeamMember name="Kaya Thomas" photo showOnlyFirstName /> was an iOS engineer at Slack and Calm before going to grad school and becoming a technical customer success manager.

- <TeamMember name="Sachin Ranchod" photo showOnlyFirstName /> was a Ruby developer and founder, and worked at GitHub and Slack before joining PostHog as an account executive.

Many more studied computer science or built their own side projects while making sales their main gig. 

Engineers, it turns out, want to buy from engineers. They want someone who can answer their question instead of saying "let me get back to you on that" every time they ask. Real experience and stories beat scripts and pitches every time. 

## You still get a chance to build

In a similar way, sales is not just about building relationships. It's not a check-in call once a quarter or randomly going into customer Slack channels to say "what's up?"

Sales now (for us) is more about looking at patterns across data and accounts to find moments where interactions (or interventions) might be needed. Engineers are better positioned to do this because it requires systems thinking (and building) rather than one-on-one relationship building.

To do this, modern technical salespeople build their own tools and processes. Things like:

- **Agent skills**: Basically everyone on our team has written skills to help them with the job. `trial-guide` reads sales calls and writes a 30-day trial plan. `spend-analysis` helps teams understand where their spend is going. `copying-endpoints-across-projects` helps customers do just that after they struggled with it. 

- **Workflows:** [Magda built workflows](/blog/scaling-customer-success) to tailor onboarding emails for specific customer setups, do outreach for billing optimization, and create follow-up tasks after every meeting.

- **Lead gateway:** When someone signs up or requests a demo, we don't just send them a link or message a Slack thread. Instead, we have a pipeline to receive, qualify, screen, enrich, score, and route leads. It uses signals from product, company, and internal team data to do this. 

- **Account health tracking:** Because we're self-serve, sales opportunities often come from existing customers. Every salesperson at PostHog has alerts, agents, and scouts monitoring for changes in their assigned accounts' health like number of products they're using, volume of data captured, and general activity.

Beyond this, salespeople at PostHog sometimes contribute changes to the main app:

- Will [fixed a customer complaint](https://github.com/PostHog/posthog/pull/59142) about not being able to paste Markdown into notebooks in a day. 
- Sachin [added a new data warehouse source](https://github.com/PostHog/posthog/pull/133115).
- Luke [added the ability](https://github.com/PostHog/posthog/pull/73318) to manage iOS exception autocapture remotely.

All this to say: sales does not necessarily mean you have to stop building. There's just less pressure to be juggling 14 agent sessions to optimize PRs merged per week. 

## Sales pays well

Maybe something another post would be too shy to tell you, but sales pays well too. Being a software engineer has long been one of the most lucrative jobs you can get (a big motivation for many), but tech sales is not far behind.

Actually, at PostHog, using our senior SF benchmark, account executives get paid more (when on target):

- Account Executive (on target earnings): $300,000
- Product Engineer: $285,000
- Customer Success Manager (on target earnings): $265,000

Beyond that, upside is uncapped. If you hit 200% of quota, you earn 200% commission.

The added benefit is that success metrics are quite transparent: make sales. Rather than relying on some esoteric engineering productivity or impact metrics, you can just look at the sales number. Number go up, pay go up.

## Sales seems more AI-proof

Sales has been around longer than software engineering, and although many software decisions are being influenced by AI, people are still the ones making the final decision. AI is still not good enough to take full ownership of big contracts. People still want people involved.

Sales looks more similar to what it did five years ago than software engineering. Salespeople might be using more AI tools, relying on health signals, and answering more of their own questions, but they're still interacting with customers, helping them figure out the value in a product, and actually doing the work to close deals. 

It's not too much of a stretch to think it'll still look pretty similar five years from now too. The same cannot be said of software engineering.

If this uncertainty, or any other reason, makes you reconsider software engineering, sales might be your savior. 

> And if you're considering sales, consider PostHog. We're hiring:
> - [Technical Customer Success Manager (Americas)](/careers/technical-customer-success-manager-americas)
> - [Technical Customer Success Manager (EMEA)](/careers/technical-customer-success-manager-emea)
