---
title: Expansion discovery on existing accounts
sidebar: Handbook
showTitle: true
---

Customers don't see PostHog the way we see PostHog. Most of them use one or two products, think of us as "the analytics tool", and have no idea how wide the product is. So the expansion conversation can't start with products. It starts with their job.

This page is the CSM-flavored version of expansion: grill the customer on what they do, what they're on the hook for, and what keeps them up at night, then work backwards to the parts of PostHog that would help and that they aren't using. Done this way, expansion is just better instrumentation for the things they already care about.

For discovery on a brand new account, see [how to do discovery](/handbook/growth/sales/how-to-do-discovery). For the seven use cases and their messaging, see [use-case selling](/handbook/growth/use-case-selling/use-case-selling).

## Principles

1. **Ask about their job, not about PostHog.** Aim for 90% questions and under 10% pitch. If you leave the call knowing their quarter's priorities, their team size, and what they're measured on, you had a good call. If you leave it knowing which products they looked at, you had a demo.
2. **Work backwards from the outcome.** Every answer about their business maps to something in PostHog. "We find out about problems when customers complain" maps to Replay Vision scanners and error tracking. "I'm on the hook for marketing ROI" maps to marketing analytics and conversion events. Write the mapping down after the call, not during it.
3. **Earn the right to grill.** You can't interrogate someone on a first call. The first example below took four months and three calls, each scoped to one question or one product recommendation, and each one landed. The grilling session was a continuation of those, not a cold ask. New to an account? Start with cost optimization and instrumentation fixes. They get replies, build goodwill, and give you the license to ask bigger questions later.
4. **Grill, then ask to meet specific people.** Discovery with your champion is step one. Step two is "who owns that?" for each problem they named, and asking for an intro to that person. One person can't adopt a product for a team they don't run.
5. **Pitch it, then offer to build the first 80%.** When something maps cleanly, don't send docs. Offer to set it up for them: a draft scanner left disabled, a proposed metric in their data catalog, the conversion event for their ad platform. They do the last 20% and own it. See [enabling your customers' agents](/handbook/growth/sales/enabling-customer-agents) for the list of things that are safe to build in their project.
6. **Lead with saving them money, then saving them time.** Cost cutting isn't glamorous, but it is what gets replies from people who have told you PostHog isn't a priority. Time-saving pitches land after you've saved them money.
7. **Don't pitch self-driving first.** Self-driving is the outcome of robust instrumentation. Robust instrumentation is the outcome of understanding what they care about beyond PostHog. Pitching it on the first call is six steps too soon.

## Question bank

Pick five, not twenty. Order them so the business questions come before anything about PostHog.

**Their job**

- What's top of mind for you going into next quarter?
- What are you measured on? What would make this a bad quarter?
- What keeps you up at night about the product right now?
- When something goes wrong for a customer, how do you find out? How long does that usually take?
- What do you do today that feels like it should be automated already?

**Their customers**

- Who are your users, and what does a good week look like for one of them?
- How do you know a customer is about to churn before they tell you?
- Where do customers complain, and who reads it?
- Which part of your product do customers think is small that is actually big? (Width of the product is a shared problem, and it's a good way into "same with PostHog".)

**Their team**

- How big is the team? How many customers or accounts per person?
- Who else on the team cares about the things we just talked about? Can I meet them?
- Who owns the data when a question comes up that the dashboard doesn't answer?
- How does your team use AI day to day? Which agents? What do they ask them?

**Their stack**

- Where does the data live that you wish was next to your product data?
- When you need a number, do you open a dashboard, ask an agent, or ask a person?
- What have you built yourselves that you'd rather not maintain?

## After the call

1. **Map answers to products** within 24 hours while it's fresh. One line per problem they named: what they said, what in PostHog answers it, who on their side owns it.
2. **Send one follow-up with a specific offer per person.** Not "here are some ideas". One concrete thing per named person, scoped so they can say yes in a sentence. If it's something you can build, say you'll build it.
3. **Send the prompt, not the clicks.** Assume they'll paste your message into their agent. Write the recommendation so an agent can act on it.
4. **Ask for the next intro** in the same message. "You mentioned your head of support owns that queue. Can I get 20 minutes with them?"
5. **Log it** in Customer Analytics so the TAM and anyone who picks up the account later can see the problems named and the mapping.

<details>
<summary>Example: a head of CS, four months in</summary>

Four months of scoped calls with the head of CS, then an onsite. Questions asked: what's top of mind for next year, what keeps you up at night, how big is the CS team and how many accounts per person, how do you know something's wrong without the customer telling you, how do you do the proactive part today.

What came out: they find out about problems when customers complain, the CS team is small relative to the account count, and "proactive" today means someone remembering to check. That mapped to Replay Vision scanners, error tracking alerts, and a customer health view. The ask at the end was to meet three named people who own those areas. Two calls were booked that week.

</details>

<details>
<summary>Example: three people in one room, one call</summary>

Different shape: three people in one room, each with a different job. Per person, the conversation was "what are you trying to figure out", then "here's what in PostHog does that", then "want me to set it up". The engineer got a Replay Vision scanner for an experiment and a fix for a 100% rollout trigger group. The marketer got research mode in PostHog AI and a conversion event for Meta. The data person got the data catalog and Business Knowledge so their agents stop giving two answers to one question. Each left with one thing built and one thing to finish.

</details>

## Related reading

- [How to do discovery](/handbook/growth/sales/how-to-do-discovery) for new accounts
- [Expansion strategies](/handbook/growth/sales/expansion-strategies)
- [Use-case selling](/handbook/growth/use-case-selling/use-case-selling)
- [Customer onsites](/handbook/growth/sales/customer-onsites)
- [Enabling your customers' agents](/handbook/growth/sales/enabling-customer-agents)
