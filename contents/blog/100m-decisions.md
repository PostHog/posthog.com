---
title: "The 6 decisions that led us to $100M ARR"
date: 2026-12-16
author:
  - ian-vanagas
rootPage: /blog
sidebar: Blog
showTitle: true
hideAnchor: true
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/our_most_important_decisions_for_100m_arr_070170238b.png
featuredImageType: full
ogImage: generated
category: Inside PostHog
tags:
  - Sales and pricing
---

We recently hit $100M ARR.

Along the way, we've written a lot about building a product people love, but probably not enough about building a successful business. 

This post aims to change that a little. It covers the "what" and "why" for 6 of the most important decisions we made _as a business_ that helped us hit this milestone.

## 1. Switching to usage-based pricing

PostHog's first pricing had five options: 
- Free: $0, 5,000 events a month, three months of data history.
- Growth: $25 per user per month, 500,000 events a month.
- Ultimate: custom.
- Self-managed: $0 with unlimited events.
- Supported self-hosted: Starts at $2,000 per month.

In July 2020, we replaced the per-user pricing on the Growth plan with a $29/month flat fee. In September, we added more tiers and a usage-based element: Hobby ($0, 20k), Starter ($19/mo, 200k), Growth ($99/mo, 500k), then $99 per extra 500k. 

![PostHog pricing page in September 2020 with Hobby, Starter, Growth, and Ultimate plans](https://res.cloudinary.com/dmukukwp6/image/upload/w_1600,c_limit,q_auto,f_auto/Clean_Shot_2026_12_16_at_14_10_15_2x_3d2359a468.png)

It wasn't until January 2021 when we went all in on [usage-based pricing](/newsletter/pricing-advice) with the first 10k events free, then $0.000225 per event, every feature included. <TeamMember name="Tim Glaser" showOnlyFirstName /> explained the reasoning as:

> We want to appeal to as many developers as possible... Developers are used to pay for a lot of services based on usage (ie Twilio, Stripe)... It also feels more dev friendly and cheaper than random buckets.

Beyond that, <TeamMember name="James Hawkins" showOnlyFirstName /> reasoned usage-based pricing would:

- Reduce the barrier to start paying us, fitting in with a bottoms up model.
- Unlock the ability to give out credits (like the [startup plan](/startups)).
- Cover any amount of usage more clearly
- Enable us to grow with customers

All of this turned out to be true and important for PostHog ever since. 

How did we choose the per-event price? It was a judgement call by looking at what the old plans cost per event and chose the highest one because it's "always easier to go down than up."

## 2. Raising our free tier

And we did go down. 

In May 2021, we [raised our free tier](/blog/100-times-more-events) from 10k events to 1M which set us up for having a generous free tier ever since.

The team got feedback that 10k events wasn't enough to try it. Giving away the equivalent of $2.25 in usage wasn't enough. Expanding that amount would help us become ubiquitous in the startup community. We had the funding to do it and didn't think we'd win by signing up lots of $50-100/month accounts. The small free tier also pushed people to self host, but we wanted Cloud to be the default. 

![PostHog pricing page after the free tier increase to 1M events](https://res.cloudinary.com/dmukukwp6/image/upload/w_1600,c_limit,q_auto,f_auto/freeevents_ca29c22d43.png)

<Caption>Before and after raising the free tier</Caption>

We've followed this up over time at PostHog too. Every product we launch gets a generous free tier and sometimes we even increase them like with [surveys](/surveys) and data warehouses. 

## 3. Getting five reference customers

Inspired by Marty Cagan's "[The power of reference customers](https://svpg.com/the-power-of-reference-customers/)," in June 2021, the team aimed to get five customers who were "paying list price, genuinely delighted, and using the product a lot." 

At this point, PostHog had [product-market fit for the free open-source product](/blog/ceo-diary-3#so-the-board-meeting) and plenty of subscribers, but hadn't sold to larger companies yet, even though they wanted to buy. Getting five reference customers aimed to change that.

Doing so refocused the company on building what they would need. Every week in the all hands, James would go over his founder-led sales progress and what potential customers needed to actually make the purchase. The team would focus on building that each week. 

This worked. By November, we smashed the goal with 10 reference customers.

Focusing on reference customers on them revealed common traits that became our [ideal customer profile](/founders/creating-ideal-customer-profile) and anti-patterns customers struggled with. It led the team to develop the sales process, customer success meetings, support, demos, and the [self-serve versus sales split](/blog/changing-to-self-serve).

It turns out once we got the first five, [getting the next set of customers](/founders/using-vc-carefully) was a lot easier. Paying customers tripled in the next six months, and revenue grew faster than customer count. 

## 4. Charging for session replay

[Session replay](/session-replay) launched in November 2020 and for two years, it was included with [product analytics](/product-analytics). 

It wasn't until December 2022 that we started charging for it. The main catalyst was abuse. A handful of high volume users would send zero events, just do session replay, and store millions of recordings. 

Giving it its own pricing was PostHog's start as a multi-product platform. This meant:

1. Customers who only wanted a single offering could still use us. 
2. We could offer individual products for cheaper and cross-sell to make up for it. 

After we started charging for it, usage went up. Before, we were known as product analytics and no one really took session replay seriously, but when we charged for it, that changed. Users gave more feedback and the product improved faster. 

![PostHog pricing calculator with separate product analytics and session recording pricing](https://res.cloudinary.com/dmukukwp6/image/upload/w_1600,c_limit,q_auto,f_auto/Clean_Shot_2026_12_16_at_15_07_47_2x_d5b35d59d8.png)

By March 2023, replay was 10% of our revenue and set us up for [multi-product pricing](/founders/multi-product-pricing) ever since. 

## 5. Sunsetting paid self-hosted

This was a controversial decision but an important one. In 2021 and 2022, paid self-hosted was a big part of the business. Several of the reference customers along with a bunch of enterprises were on paid self-hosted plans.

As PostHog grew, hosting it at scale became harder, even for us internally. We saw issues pop up in every part of the stack. Fixing these issues was significantly harder when we were debugging them in our customer's self-hosted instances. This often involved long calls with expensive engineers on both sides. Our small infrastructure team was spending an outsized amount of time supporting the 3.5% of our users using our self-hosted Kubernetes deployment.

So [we sunset it](/blog/sunsetting-helm-support-posthog). We decided to double down on mass adoption in high potential startups instead of enterprises which aligned with our mission of increasing the number of successful products in the world.

This cost us customers, revenue, and reputation, but was ultimately the right call as this mass startup focus continues to serve us well. 

## 6. Doing sales the PostHog way

PostHog started without sales. [James did a lot of the selling himself](/blog/ceo-diary-5#having-a-founder-do-the-first-sales-was-useful) like with the reference customers. The first sales page went up in May 2021, said we were 100% inbound, and had three values:

1. No sales-y talk
2. Frighteningly responsive
3. Engineers helping engineers

By late 2021, the inbound was becoming too much so we made our first two [customer success hires](/blog/customer-success-at-posthog) to deal with it. They built out the start of the product-led "sales" function at PostHog. And for a while, that was all there was.

It wasn't until October 2023 and over $5M ARR that James and Tim were having calls with big customers when they realized: these generate a lot of sales opportunities. There must be thousands more of these opportunities if someone talked with all the other existing customers. Opportunities like cross-sell, expansion, and longer-term deals.

This led to the customer success team restructuring a bit to look like this:

- <TeamMember name="Simon Fisher" showOnlyFirstName />: sales to Extra Large customers, also the CSM for them "because expansion is particularly important here."
- Cameron: sales to Large and Medium customers and routes smaller ones to self-serve.
- <TeamMember name="Charles Cook" showOnlyFirstName />: inbound SDR for "sign ups from big company poking around." He said himself: "We will hire here, as he will do this badly."
- <TeamMember name="Mine Kansu" showOnlyFirstName />: CSM for all Medium and Large customers "post 2 paid invoices."

This split worked well and was really how our sales team started. By April, we're nearly at $10M ARR, Simon and Cam changed their title to account executives, Mine had moved to RevOps, and we were hiring AEs and CSMs into the new structure. 

These roles remained hybrid roles supporting their customers after purchase rather than selling and throwing over the wall for someone else to manage which is still largely the case today.
