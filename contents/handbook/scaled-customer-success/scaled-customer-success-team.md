---
title: Overview
sidebar: Handbook
showTitle: true
---

## How we work

First and foremost, we’re account-agnostic, which makes us different from other GTM teams. This means that we don’t have our book of customers, and our focus is on being fast, responsive, and available to a huge number of customers. This is precisely why we use, e.g., a Team Link for customers to book the call - they can choose a person closest to their time zone, and both the experience and value provided remain the same across the team. 

Day-to-day, we collaborate closely with Account Executives and Account Managers, especially when a customer would benefit from a dedicated PostHog human, and the <SmallTeam slug="support">Support team</SmallTeam> on solving issues.

Customer conversations are a mine of information about our users and their needs, which makes us a fantastic liaison for the Product teams. We share product feedback whenever it surfaces. 

Since our team is still a relatively new addition to the wider GTM team, we're a highly collaborative and creative bunch who are not afraid to try new ideas, iterate, and build the foundation for the team's future work.

## Scaled Customer Success

We’re the first GTM team at PostHog built to work with customers at scale. While our original focus was helping customers get off to a successful start, our vision for Scaled Customer Success goes beyond onboarding.

We want to bridge the gap between self-serve support and dedicated Customer Success by being there for higher-paying customers who don’t have a PostHog person assigned to them. By using signals from product usage, billing, and customer activity, we can identify moments when someone might be struggling, missing out on value, or at risk of quietly churning.

Rather than waiting for customers to ask for help, we want to proactively reach out with relevant advice, practical guidance, and a human touch when it matters most. Ultimately, our goal is to help more customers succeed with PostHog, even when they don’t have a dedicated person looking after them.

### Onboarding program

The onboarding program ensures a successful start of the user journey with PostHog. That means making sure that our customers get the most value out of using PostHog, they are aware of best practices, their setup is solid, and they don’t pay for something they don’t need. Ultimately, we serve as the customer's sparring partner in achieving their goals, so we need to understand their needs, their business, and where they’re coming from.

The north star metric for the onboarding program is 90% 3-month logo retention: of the customers we engaged, the share still using PostHog three months after their first paid month. You can track it on the <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401110">Impact dashboard</PrivateLink>. We also care about net dollar retention for this segment, but we treat it as an auxiliary metric.

The program covers customers who self-serve PostHog and generate a forecasted bill of over $500. In practice, billing is metered and in arrears, and we don't know what people will pay when they sign up (or when they first exceed a $100 forecast), so _most_ accounts with a forecast over $500 are routed to the program. It also covers a couple of other segments:

-   YC program participants at the roll-off of the plan.
-   Startup customers rolling off, who have generated a first bill in the $500-$1500 range.
-   Startup plan customers with high credit usage (> ~$1500).
-   Hype startups we want to work with (despite being below $ thresholds), or longer-standing customers that have paid in this range and need billing or setup assistance.

Since the program focuses on customers who've signed up and have a forecasted bill, in most circumstances, it's not the right fit for customers who:

-   Haven't signed up or generated a bill, but have contacted sales.
-   Are early-stage startups on the startup plan with no billing or low credit usage (<$500/mo).
-   Have paid more than 3 bills.

### Paid consultation

Customers who normally fall outside the onboarding program still have a chance to get help! They can buy an Onboarding consultation [via our merch store](https://posthog.com/merch?product=30-min-onboarding-consultation).

After making the purchase, the customer gets a link to book a meeting, and they can contact our <SmallTeam slug="billing">Billing team</SmallTeam> if they can't find an appropriate time slot. The <SmallTeam slug="billing">billing team</SmallTeam> handles issuing credits/refunds accordingly. However, since it's a paid service, we should prioritize these and try to make space in our calendars, if possible.

A few things to keep in mind:

- The booking link has no expiry, so there's no need to follow up with the customer if they haven't booked the call instantly - they can do so at the most convenient time.
- If someone did book the meeting but didn't show up at a consultation, issue them credits for the missed meeting, and follow up with the customer to offer a meeting at another time.
- If they had a call with us and then need more help, we'll offset the onboarding call cost against a professional services package.
- If the customer has a CSM, AE, or AM assigned, their dedicated PostHog human should run the call.
- If the customer already belongs to the Onboarding bucket, prioritize meeting with them, and add credits to their account, as they would get the same service anyway.

Internally, when someone purchases a call, we get notified in our Slack channel, and `Onboarding:: User orders an onboarding consultation from the merch store` sets the account's Onboarding Pipeline to `Purchased Onboarding Call` for tracking purposes. If it can't find the buyer's account, it says so in the channel, and you set the status by hand. Check who completed the purchase, look them up in PostHog Customer Analytics for more context, check whether they booked a call, and add a note if needed.

### Tooling

Check out the list of [shared tools](https://posthog.com/handbook/growth/sales/sales-and-cs-tools).

The team-specific tools for this team are:

- Onboarding hub in PostHog Customer Analytics, and <PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts?view=01a11d0a-3430-73f3-be27-777e0b6c904b">comprehensive onboarding view</PrivateLink> with Onboarding accounts.
- PostHog <PrivateLink url="https://us.posthog.com/project/2/workflows">Workflows</PrivateLink>, where everything named `Onboarding::` sends our automated emails and keeps the pipeline up to date.
- The team dashboards, listed under [Reporting](#reporting).
- [Skills](/handbook/scaled-customer-success/skills), the Claude skills we've built for work we do over and over, like researching an account.
- The weekly <PrivateLink url="https://github.com/PostHog/company-internal/issues?q=is%3Aissue+in%3Atitle+%22%5BSPRINT%5D+Scaled+CS%22">`[SPRINT] Scaled CS` issue</PrivateLink> in the `company-internal` repo, where each of us adds a retro and next week's plan as a comment.
- [Shared Calendly link](https://calendly.com/posthog-onboarding-team) - make sure to add buffer to your schedule to avoid having calls back-to-back.
- [GitHub project board](https://github.com/orgs/PostHog/projects/134/views/1).
- <PrivateLink url="https://drive.google.com/drive/u/0/folders/0ADuSyIJNgdr-Uk9PVA">Onboarding Google Drive</PrivateLink> with all relevant documents.
- <PrivateLink url="https://github.com/PostHog/company-internal/tree/master/onboarding-team">Alfred workflows</PrivateLink>.

### Reporting

Magda posts a weekly update in `#team-scaled-customer-success` every Monday. It covers the week before: Scaled CS numbers, onboarding account coverage, customer engagement, sales handoffs, and what each of us worked on. To get your work into it, add your comment to the sprint issue by end of day Friday, and post what you shipped in the channel.

The numbers live on four dashboards in our internal PostHog project:

| Dashboard | What it shows |
|---|---|
| <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401110">Impact</PrivateLink> | What the team did each month and what came of it, with the north star metric at the top |
| <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401111">Onboarding pipeline</PrivateLink> | The onboarding program day to day: accounts by stage, customers waiting on a reply, billing problems, and the email sequence |
| <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401112">Signals program</PrivateLink> | The Scaled CS intervention: emails by signal, replies, calls, and sales handoffs |
| <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401113">Manager view</PrivateLink> | Where the team's time goes: emails, calls, tasks, and stage moves per teammate. People are listed alphabetically, not ranked |

Each dashboard has a "How to read this" section at the bottom with its definitions.

## How to succeed

### How to deal with complex technical issues

Our role is pretty hybrid and lives at the intersection of other teams. As much as we love solving our own problems, escalations may happen. Here’s a brief guide on how to handle them:

-   Do your homework – check our docs, ask PostHog AI, and search Slack and PostHog Support for similar questions. You can also check GitHub to see whether we have a bug or enhancement logged. If that doesn’t bring you closer to a solution, ask in the team Slack channel.
-   Don’t be afraid to admit when you don’t know something. Note it down and circle back once you’ve found the answer! Honesty goes a long way.
-   Consider sharing a Loom recording in your reply to the user – It might be more efficient than a written instruction.
-   If the issue requires in-depth troubleshooting, you can direct the user to create a ticket from the app, or you can do so on their behalf. Just remember to let them know before you do, so they’re not surprised when they see it in the UI!
-   Before escalating the issue to Support, gather as much information and context as possible so your handover is informative and thorough. You can also share a recording of the call with the team, highlighting the relevant timestamp.
-   If a support issue lands in your inbox, [forward it to one of our support addresses and cc the customer](/handbook/support/posthog-support#forwarding-customer-emails). Make sure to double-check in PostHog Support that the ticket is not marked as Resolved.
- Ideally, after the meeting with the user, they should know how to seek further help. That includes using PostHog AI, consulting the docs, and reaching out to our <SmallTeam slug="support">Support team</SmallTeam>.

### How to deepen your knowledge

-   Go through Sales docs, especially [Contract Rules](https://posthog.com/handbook/growth/sales/contract-rules), [Creating Contracts](https://posthog.com/handbook/growth/sales/contracts), and others from the SalesOps section. There will be some related conversations that you'll need to handle yourself, so come prepared.
-   Add yourself to some AEs' Slack channels to see what kinds of questions are being asked and how they’re solved.
-   Check call recordings in <PrivateLink url="https://us-26000.app.gong.io/home?workspace-id=8823646477612786274">Gong</PrivateLink>, our [default recorder for new calls](/handbook/growth/sales/sales-and-cs-tools#our-canonical-call-stack). Older recordings are in the <PrivateLink url="https://app.buildbetter.app/folders/14593">Technical product troubleshooting</PrivateLink> and <PrivateLink url="https://app.buildbetter.app/folders/18024">Sales &amp; CS Trainings</PrivateLink> BuildBetter folders.
-   Go through <PrivateLink url="https://docs.google.com/document/d/1x8fnUUi5bDGeSYQl_E-_fViuNxi7j_tC0YwhLC5lwv0/edit?tab=t.0#heading=h.cioukeluttdh">Product Homework</PrivateLink> and [Analytics Exercise](https://posthog.com/handbook/customer-success/new-hire-onboarding-exercise).
-   Go through the [PostHog curriculum](https://posthog.com/handbook/customer-success/new-hire-onboarding#learning-posthog).
-   Check out [Troubleshooting tips](https://posthog.com/handbook/support/troubleshooting-tips) and attend/watch <PrivateLink url="https://drive.google.com/drive/u/0/folders/0ANaJ7VgQLiw-Uk9PVA">Product AMAs</PrivateLink> that are scheduled periodically.
-   Take [CoachHog](https://coachhog.lovable.app/) for a spin!
