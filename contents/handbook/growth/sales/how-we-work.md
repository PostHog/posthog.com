---
title: How we work
sidebar: Handbook
showTitle: true
---

> This page covers more of the operational detail of how the Technical Account Manager team generally works - for a broader overview of roles and responsibilities, visit the [overview page](/handbook/growth/sales/overview). If you're looking for how the <SmallTeam slug="sales-cs">New Business Sales team</SmallTeam> (Technical Account Executives and BDRs) works, see [their How we work page](/handbook/growth/sales/new-business-how-we-work).

## Expansion Technical Account Managers

Expansion TAMs drive expansion for existing PostHog users.

Each TAM owns a book of established customers. An account qualifies for a book if it has 9+ months of tenure and current MRR above $1.6k (roughly $20k+ ARR). RevOps builds and maintains the books, and decides which accounts are added or removed at the end of each quarter.

We use the TAM field in Customer Analytics to show which book an account belongs to. TAMs and managers don't set this themselves - RevOps makes all assignment decisions.

### Flagging accounts for focus

When you're focusing on working an account, add the `tam focus` tag to it in Customer Analytics.

If the account already has a CSM, have a call with them to understand the account before you start. Add your notes from that call to the account in Customer Analytics.

Team leads review the focus accounts about once a month.

## How commission works - Technical Account Managers

**General principles**
- We want to align incentives - TAMs get paid for growing their book beyond what we'd expect
- Hitting target pays 100% of target commission, and total commission is uncapped

> This plan is likely to change as we scale up the size and complexity of our sales machine! RevOps monitors the metrics on an ongoing basis and will run a mid-year review to decide whether any adjustments are needed. This is completely normal - we will ensure everyone is treated fairly.

**Target.** A TAM's annual revenue target is 3x annual OTE, divided by four to make it a quarterly amount. At $200k OTE ($100k salary, $100k target commission), the target is $150k of credited extra revenue by Q4 (3x annual OTE / 4). Hitting it earns the full $100k target commission.

**Rate.** Target commission divided by target revenue: $100k / $150k = 2/3 (66.67%). The rate stays the same every quarter.

**Expected revenue.** Each account's starting revenue is its net usage-basis revenue for the three completed months before the plan starts, or before the account is added to the book for in-year additions. The expectation grows 2.5% per quarter, compounded from that original amount.

For example, an account with a baseline of $30k from Oct–Dec 2026 has an expected quarterly revenue of Q1: $30,750 → Q2: $31,519 → Q3: $32,307 → Q4: $33,115.

**Annual contracts and discount changes.** When an account moves to an annual contract, its revenue drops by the discount even if usage stays the same. The TAM doesn't set the discount, so the plan resets the account's starting revenue instead of counting the drop against them.

The reset applies when:

- An account moves from monthly to annual
- An annual contract renews at a different discount
- An annual contract lapses back to monthly
- An account's contract terms change during its baseline months (Oct–Dec 2026)

There is no reset for a renewal at the same discount, or for an account already on an annual contract when the plan starts.

Starting in the contract's first month, the account's starting revenue is multiplied by (1 − new discount) / (1 − old discount). The 2.5% quarterly growth then compounds from the reset number. If the contract starts mid-quarter, the reset applies only to the months on the new contract.

The adjustment works in both directions. A lapse from a 20% discount back to monthly multiplies starting revenue by 1.25, which raises the bar. The plan adjusts the expectation rather than grossing revenue up to list price, so growth on annual accounts counts at the price PostHog actually collects, the same as on monthly accounts.

Example: an account starts the plan at $30k a quarter and signs an annual contract at 20% off in Q2.

- Reset starting revenue: $24,000
- Q4 expectation: about $26,491
- Q4 revenue of $28,000 adds $1,509 to credited extra revenue
- Flat at $24,000 subtracts $2,491 from credited extra revenue

Without the reset, the flat account would show about −$9,114 in Q4. About $6,623 of that comes from the discount alone.

RevOps applies the reset at quarter close, using the contract start date and discount from the Prepurchase credit processing sheet. TAMs don't need to request it, and commission already paid stays paid.

**Quarterly commission calculation**

1. For each account, subtract expected quarterly revenue from actual quarterly revenue.
2. Cap each account's result at +$75,000 or −$75,000.
3. Sum across the book. Gains and losses offset. The total is "credited extra revenue."
4. Payment = (credited extra revenue × 2/3) minus all commission already paid this plan year. If the result is zero or negative, the TAM gets nothing that quarter.

*Example calculation for a Q3 payout*

| Account | Expected revenue | Actual revenue | Difference |
| :---- | :---- | :---- | :---- |
| A | $50k | $80k | +$30k |
| B | $40k | $25k | −$15k |
| C | $100k | $200k | +$75k (capped) |

- Credited extra revenue: $30k − $15k + $75k = $90k
- Q3 earned: $90k × 2/3 = $60k
- Less already paid (Q1: $20k + Q2: $15k): $60k − $35k = **$25k Q3 payout**

*Example full year*

|  | Q1 | Q2 | Q3 | Q4 | Full year |
| :---- | ----: | ----: | ----: | ----: | ----: |
| **What happened** | Strong start | One account contracts | Recovers past Q1 high | Hits target |  |
| **Expected revenue** (baseline × 1.025ⁿ) | $993,225 | $1,018,056 | $1,043,507 | $1,069,595 |  |
| **Actual revenue** | $1,038,225 | $1,048,056 | $1,133,507 | $1,219,595 |  |
| **Credited extra revenue** (actual − expected) | $45,000 | $30,000 | $90,000 | $150,000 |  |
| **Commission entitlement** (credited × 2/3) | $30,000 | $20,000 | $60,000 | $100,000 |  |
| **Less: already paid** | $0 | $30,000 | $30,000 | $60,000 |  |
| **Commission payout** | $30,000 | $0 | $30,000 | $40,000 | **$100,000** |
| **Base salary** | $25,000 | $25,000 | $25,000 | $25,000 | **$100,000** |
| **Total comp** | **$55,000** | **$25,000** | **$55,000** | **$65,000** | **$200,000** |

**Rules.** There are no clawbacks and no carried-forward shortfall. Total commission is uncapped; only the per-account contribution is capped. After a dip, the TAM earns nothing more until credited extra revenue passes its previous high. In effect, annual commission equals 2/3 of the highest credited extra revenue reached in any quarter. Separate entry and exit rules handle accounts added to or removed from a book.

**During ramp**

For your first three months you carry a full target, not a reduced ramp target. You are guaranteed 100% of your OTE as a floor, so a slow start won't cost you. In each ramp period you are paid the higher of that floor or the commission you earn. You do not get the floor and commission on top of it.

See the [new hire FAQ](/handbook/growth/sales/new-hire-onboarding#new-hire-frequently-asked-questions) for how the floor is prorated by start date.

### TAM book of business rules

1. Only accounts assigned to your book by RevOps (with the TAM field set in Customer Analytics) count toward your commission.
2. Individual TAMs and managers can't request specific accounts or remove accounts from a book. Accounts enter and exit only through the quarterly book review run by RevOps.
3. Contracting accounts stay in your book. We generally won't adjust comp for contraction - it's part of managing a book of business. A drop shows up as negative credited extra revenue (capped at −$75k per account per quarter) and offsets gains elsewhere.

### Coming off an account

TAMs can't remove accounts from their own book. An account only leaves a book when it churns for a reason outside the TAM's control. Qualifying examples:

- Company shutdown
- Acquisition by a company that isn't a PostHog customer, leading to churn
- Account transfer following a customer acquisition

At the end of each quarter, RevOps and Ben decide which accounts fall into this bucket. When an account exits for a qualifying reason, both its revenue and its expectation are removed from the book, so the churn counts neither for nor against the TAM.

> A customer being negative/difficult to work with isn't a reason to come off an account.  It's your job to turn them around to being a happy customer (AKA be their favorite).

## Team lead quota

From your first full quarter as a team lead in Sales, you will move to a 60% base 40% commission split in reflection of your new player/coach role.  This will be based on your team's attainment.

To calculate the team target, we combine the targets of all team members with proration applied if they are still ramping:

 - For fully ramped team members we add 100% of their target to the team target.
 - For team members who begin the quarter still in their first three months in the role we add 50% of their target to the team target.

> If someone leaves the team, we may recalculate the team target depending on how their accounts and opportunities are reallocated to others in the team. If someone joins the team, we don't change the team target, and don't count their contribution towards the existing target, to keep it simple.

## Travel to see customers

You are likely to need to travel a lot more than the typical PostHog team member in order to meet customers. Please make sure that you follow our company [travel policy](/handbook/people/spending-money) and act in PostHog's best interests. We trust you to do the right thing here and won't pre-approve your travel plans, but we do keep track of what people are spending and the <SmallTeam slug="people">Ops team</SmallTeam> will follow up with you if it looks like you are wasting money here. We are not a giant company that pays for fancy flights, accommodation, and meals so please be sensible.

As a TAM, we want you to get in front of customers in person on a regular cadence. As a baseline:

- **Visit local customers (those near you) once a quarter.** If a customer is within easy travelling distance, it's a great opportunity to see them regularly. Even if they aren't directly your customer, showing up with donuts helps develop strong relationships.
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

## Working with customers in Slack

Most of our customers use Slack, and it's a great way for us to be responsive to them. Qualified customers can get a [shared Slack channel](/handbook/growth/sales/slack-channels); you should set one up with high touch accounts for easier engagement.

We share channels via [Slack Connect](https://slack.com/resources/using-slack/getting-started-with-slack-connect) and add SupportHog so that both PostHog and the customer can raise support tickets directly from a Slack thread — react with the :ticket: emoji or mention `@SupportHog`. This syncs the conversation into [PostHog Support](/handbook/support/posthog-support) so our Support and Engineering teams can work on customer issues in a familiar context.

See [Shared Slack channels with customers](/handbook/growth/sales/slack-channels) for the full setup steps, including channel naming, who to invite, and how to support customers who use MS Teams instead.

> It's your job to ensure your customer issues are resolved, make sure you follow up with Support and Engineering if you feel like the issue isn't getting the right level of attention.

## Customer calls on Zoom

We run all customer calls on Zoom. See [sales & CS tools](/handbook/growth/sales/sales-and-cs-tools#connecting-them-together) for how to set up Zoom, Gong, and Granola. You can also [add a PostHog video to your Zoom waiting room](/handbook/growth/sales/sales-and-cs-tools#customize-your-zoom-waiting-room) for customers who join early.
