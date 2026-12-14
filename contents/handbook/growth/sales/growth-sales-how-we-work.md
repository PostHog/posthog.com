---
title: How we work
sidebar: Handbook
showTitle: true
---

> This page covers more of the operational detail of how the Growth Sales team generally works - for a broader overview of roles and responsibilities, visit the [overview page](/handbook/growth/sales/overview). If you're looking for how the <SmallTeam slug="sales-cs">New Business Sales team</SmallTeam> (Technical Account Executives and BDRs) works, see [their How we work page](/handbook/growth/sales/new-business-how-we-work).

## Roles

We have three sales roles at PostHog, in various teams:
- Technical Account Executives - closing new business from [inbound](/handbook/growth/sales/new-sales) and [outbound](/handbook/growth/sales/outbound-sales) leads and expanding their usage of PostHog in the next 12 months, or for the Growth Sales team, closing new business from self-serve and PLG customers who are early in their PostHog journey.
- Technical Account Managers - [expansion](/handbook/growth/sales/expansion-and-retention) from existing customers
- Business Development Reps, aka BDRs - generating leads for new business, including via [cold outbound](/handbook/growth/sales/outbound-sales)

### Growth Sales - Technical Account Executives
TAEs on this team have largely the same goals and principles as the New Business team, with the major difference being the source of leads, which are PLG customers who self-served on PostHog without human intervention. We believe it makes sense for this team to operate independently, because the way to approach these customers is a bit different as they haven't initially raised their hand to speak to a human. 

The general philosophy behind this starts from analyzing our successful human managed accounts who spend a significant amount (i.e. over $20,000 per year) and finding that most of the revenue growth from these accounts occurs in their first 3-9 months of their PostHog journey. 

There are thousands of accounts in this pool of customers still in months 3-9 who are not working with our New Biz team already, and thus we formed the Growth Sales team to work with these accounts and expand the PostHog usage footprint and sign them to pre-paid commitments. 

## Where Growth Sales gets their leads
The leads surfaced to Growth Sales TAEs will come from the lead gateway router, specifically triggering on "Growth Score". You can see more about how this works in this section <link to correct part of the revops/gtm handbook>, but in general it will be any account that we anticipate will have future growth as the growth score indicates high potential and probability based on matching to our managed sales accounts.

TAEs on this team will work from those leads in an effort to accelerate their expansion to new PostHog products and increased footprint and signing them to a discounted credit agreement, which will be the basis of the commission-based pay for the role.


## How commission works - Growth Sales, TAEs

**General principles**
- We want to align incentives - TAEs get paid when PostHog gets paid
- 100% quota attainment leads to a 50/50 of OTE and Commission split
- TAEs cover 5x their OTE with their quota

> This plan, including the OTE to quota ratio, is likely to change as we scale up the size and complexity of our sales machine! For example, the rate plan will be reviewed when attainment regularly exceeds 5x OTE. This is completely normal - we will ensure everyone is treated fairly. For now we are generally trying to optimize for something straightforward here so it’s easy for PostHog (and you) to calculate commission. 

**How we calculate**

**Variables**

- Your quota is set for the year and then divided by 4 - this means you don't have to cram deals into the end of a quarter.
- Commission is _uncapped_ and paid out on a sliding scale based on the % of your quota you hit. Hit 100% quota, get 100% of commission. 0% for 0%. And 200% for 200%.
- Quota is based on $ amount sold, not credits/product usage, so you can't in theory sell a $500k deal with an 80% discount and claim the full $500k to your quota, for example. Ways to hit quota:
  - The invoice payment amount for any pre-purchased credit deals in the first 12 months after they become a paying customer.
    - If the purchase is a renewal of an earlier credit purchase (i.e. at the end of the first year) then you'll get recognised on the difference between the initial purchase and renewal purchase.
    - If the purchase is a [top-up of the current term](/handbook/growth/sales/contract-rules#starting-a-new-term-early) (i.e. a new order form for more credits that expire with the existing term, signed in the first half of the full term, e.g. the first 6 months of an annual term or the first 18 months of a 3-year term), then you'll get recognised on the full invoice payment amount of the top-up. A purchase after the first half of the term that starts a new term is an early renewal, and you'll get recognised on the difference as above.
 - ARR from monthly customers for the first _12 months_ after you sign them up as a monthly customer as long as you are the primary account owner.
 - Only accounts that you [own in Customer Analytics](/handbook/growth/sales/account-allocation#account-ownership-in-customer-analytics) count toward quota. Your assignment comes from Salesforce automatically, but the `AE Managed` tag does not. Add the `AE Managed` tag in Customer Analytics once you've aligned with team leadership.
  - For multiyear contracts, we will true the quota ARR up to the year 1 equivalent amount as you'll have given a deeper discount but there is more committed revenue for PostHog which is a good thing.
    - The way we work this out is by taking the annual credit purchased by the customer and applying the standard 1 year discount to it.
  - Your quota will depend on your OTE
- A deal counts toward quota in the quarter of its effective date. For annual deals, the effective date is the contract start date or the signature date, whichever is later. For monthly accounts, each payment counts toward the quarter it falls in.
- Commission is paid out quarterly, and is subject to clawbacks if the invoices remain unpaid.
  - We want you to secure upfront payment - which helps PostHog and helps you.
    - If you close an annual contract with monthly payments, you will still get recognized for the full commission amount, but the actual payout of your commission will be quarterly.
  - We want you to ensure the customer has paid, and we don't want AEs to throw invoice chasing to a finance person
    -  This means you should make friends with the finance person on the customer's side, and ensure all payment paperwork is in order to allow for the customer to pay.
  - For monthly customers, commission is only paid after all 3 invoices have been paid
    - Commission is still paid out quarterly even if the customer pays monthly
  - Overdue invoices from the current quarter will be excluded from commission payouts, with the cutoff being the 14th of the calendar month following the quarter (January, April, July, and October)
  - Invoices that are issued in the final period of the current quarter, but are due at a date beyond the 14th of the calendar month following the quarter (January, April, July, and October), will be paid on the good faith assumption that the customer will pay on time and you will assist in securing timely payment. If the invoice becomes overdue in a future quarter, it will be subject to a clawback in that quarter. 
  - If we have to give a customer a big refund, we’ll deal with your commission on a case by case basis or via clawback.
  - Commission payments are made at the end of January, April, July, and October. Fraser will send you an email that breaks down your commission and explains how you did.

**During ramp**

For your first three months you carry a full quota, not a reduced ramp quota. You are guaranteed 100% of your OTE as a floor, so a slow start won't cost you. In each ramp period you are paid the higher of that floor or the commission you earn on net new business you personally close. You do not get the floor and commission on top of it.

See the [new hire FAQ](/handbook/growth/sales/new-hire-onboarding#new-hire-frequently-asked-questions) for how the floor is prorated by start date.

### Performance expectations for Technical Account Executives

There are [cultural](/handbook/company/culture) and [role-based expectations](/handbook/growth/sales/overview) for TAEs at PostHog. We also now have enough data to define minimum performance exceptions for TAEs relative to the annual commmission targets. 

After your ramp period, you should expect to have a performance conversation with your lead and Ben if:

- You are under 80% of your annual quota, _and_
- You have finished two consecutive quarters under 70% of your quarterly target

These standards are likely to change as the role evolves. Any changes will be reflected in the handbook. We will always consider any relevant context when having these conversations with you - quota does not exist in a vacuum!

**During ramp**

For your first three months you carry a full quota, not a reduced ramp quota. You are guaranteed 100% of your OTE as a floor, so a slow start won't cost you. In each ramp period you are paid the higher of that floor or the commission you earn on net new business you personally close. You do not get the floor and commission on top of it.

Deals a previous owner signed (including ones with a future-dated start that lands in your ramp quarter) do not count toward ramp commission. The floor already covers you while you build. See the [new hire FAQ](/handbook/growth/sales/new-hire-onboarding#new-hire-frequently-asked-questions) for how the floor is prorated by start date.

## Team lead quota

From your first full quarter as a team lead in Sales, you will move to a 60% base 40% commission split in reflection of your new player/coach role.  This will be based on your team's quota attainment although you may still have your own individual quota target.

> If you have an individual quota, it will be lower than others in the team as you'll be spending more time on managing the team, but we still want you to demonstrate the sales individual contributor skills to your team.  

To calculate the team quota, we combine the quota of all team members with proration applied if they are still ramping:

 - For fully ramped team members we add 100% of their quota to the team quota.
 - For team members who begin the quarter still in their first three months in the role we add 50% of their quota to the team quota.

Example: With a flat quota of $250,000 and 3 fully ramped people, and 1 ramping, the team quota would be $875,000 (($250,000 * 3) + $125,000)

> If someone leaves the team, we may recalculate the team quota depending on how their accounts and opportunities are reallocated to others in the team. If someone joins the team, we don't change the team target, and don't count their contribution towards the existing target, to keep it simple.

## Travel to see customers

You are likely to need to travel a lot more than the typical PostHog team member in order to meet customers. Please make sure that you follow our company [travel policy](/handbook/people/spending-money) and act in PostHog's best interests. We trust you to do the right thing here and won't pre-approve your travel plans, but we do keep track of what people are spending and the <SmallTeam slug="people">Ops team</SmallTeam> will follow up with you if it looks like you are wasting money here. We are not a giant company that pays for fancy flights, accommodation, and meals so please be sensible.

We want you to get in front of customers in person on a regular cadence. As a baseline:

- **Visit local customers (those near you) once a quarter.** If a customer is within easy traveling distance, it's a great opportunity to see them regularly. Even if they aren't directly your customer, showing up with donuts helps develop strong relationships.
- **Visit your big customers twice a year.** Your largest accounts warrant more face time, so plan to see them at least twice a year even if they aren't local to you.
- **Visit your closest tech hub (SF, London, etc.) once a year.** A lot of customers and prospects cluster around major tech hubs, so make a point of getting to the one nearest you at least annually and stacking up meetings while you're there.

These are guidelines, not limits — if it makes sense to see a customer more often, do it. Use your judgement, be sensible with spend, and prioritize the trips that will have the biggest impact on retention and expansion. As a general rule, larger customers justify more regular visits.

## Working with engineering teams

We hire Technical AEs. This means you are responsible for dealing with the vast majority of product queries from your customers. However, we still work closely with engineering teams!

**Product requests from large customers**

Sometimes an existing or potential customer may ask us to fix an issue or build new features. These can vary hugely in size and complexity. A few things to bear in mind:

- Engineers at PostHog [talk to customers](/handbook/making-users-happy#engineers-talk-to-users-and-provide-support). It's much better to bring engineers onto calls to speak to a large customer to talk to them directly than just do the call yourself and copy and paste notes back and forth. This is especially useful if a) the team was already considering building the feature at some point, b) it's an interesting new use case, or c) the customer is really unhappy for valid reasons and could churn.
- Provide as much internal context as you can. If a customer sends a one-liner in Slack, don't just copy and paste into a product team's channel - find out as much as you reasonably can first, ask clarifying questions up front etc. Otherwise the relevant team will just ask you to do this anyway.
- We already have [principles](/handbook/how-we-make-money#principles-for-dealing-with-big-customers) for how we build for big customers - if you have a big customer with a niche use case that isn't applicable to anyone else, you should assume we won't build for them (don't be mad!)

Finally, if you are bringing engineers onto a call, brief them first - what is the call about, who will be there. And then afterwards, summarize what you talked about. This goes a long way to ensuring sales <\> engineering happiness.

**Complicated technical questions**

You will run into questions that you don't know the answer to from time to time - this is ok! Some principles here:

- Try to solve your own problems. Deep dive the docs, ask PostHog AI, ask the rest of the sales team first - a bit of digging is a valuable opportunity for you to learn.
- Similar to the above, don't just copy and paste questions from Slack with no context. Add some commentary - 'they have asked X, their use case is generally Y, I think the answer might be Z - is that right?'. Do some of the lifting here, rather than putting all the mental load on an engineering team.
- If you open a ticket in PostHog Support and know which team the ticket needs to go to, [assign the ticket to that team](/handbook/support/posthog-support#escalating-a-ticket) so that it bypasses support and goes straight to them.

## Working with customers in Slack

Most of our customers use Slack, and it's a great way for us to be responsive to them. Qualifying customers and prospects can get a [shared Slack channel](/handbook/growth/sales/slack-channels), and you should set one up as early as it makes sense in your relationship with them.

We share channels via [Slack Connect](https://slack.com/resources/using-slack/getting-started-with-slack-connect) and add SupportHog so that both PostHog and the customer can raise support tickets directly from a Slack thread — react with the :ticket: emoji or mention `@SupportHog`. This syncs the conversation into [PostHog Support](/handbook/support/posthog-support) so our Support and Engineering teams can work on customer issues in a familiar context.

See [Shared Slack channels with customers](/handbook/growth/sales/slack-channels) for the full setup steps, including channel naming, who to invite, and how to support customers who use MS Teams instead.

> It's your job to ensure your customer issues are resolved, make sure you follow up with Support and Engineering if you feel like the issue isn't getting the right level of attention.

## Customer calls on Zoom

We run all customer calls on Zoom or Meet. See [sales & CS tools](/handbook/growth/sales/sales-and-cs-tools#connecting-them-together) for how to set up Zoom, Gong, and Granola. You can also [add a PostHog video to your Zoom waiting room](/handbook/growth/sales/sales-and-cs-tools#customize-your-zoom-waiting-room) for customers who join early.
