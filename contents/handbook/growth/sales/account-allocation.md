---
title: Account allocation and handover
sidebar: Handbook
showTitle: true
---
We have different roles who manage customers through their lifecycle. Customers typically sign up and start paying on their own, or land via a [Technical Account Executive](/handbook/growth/sales/new-business-how-we-work). Once an account hits $20k a year in usage-based spend, or is on a non-legacy Enterprise plan, a [Customer Success Manager](/handbook/customer-success/how-we-work) becomes the point of contact. Once an account has 9+ months of tenure and MRR above $1.6k, RevOps also assigns a [Technical Account Manager](/handbook/growth/sales/how-we-work#technical-account-managers) on top at the next quarterly book review.

The [customer journey and coverage model](/handbook/growth/sales/customer-journey) covers the phases an account moves through and who covers it at each one. This page covers the operational side: book planning, how TAMs get added and removed, and handover mechanics.

We're partway through this transition. Not every $20k+ account has a CSM yet, so some accounts are TAM-only for now. The rules below describe where we're headed. Where today works differently, we've noted it.

## How coverage works

### CSMs are the base layer

Every account at $20k+ in usage-based ARR, or on an Enterprise plan, gets a [CSM](/handbook/customer-success/customer-success). The threshold is what the customer actually consumes, not what they've contracted for: signing a prepaid or annual contract doesn't make an account a CSM account on its own. They own the relationship: onboarding depth, product health, engagement, retention. If nothing else is happening on an account, the CSM is who the customer knows.

### TAMs are an overlay

A [TAM](/handbook/growth/sales/how-we-work#technical-account-managers) is added on top of the CSM. Every account with 9+ months of tenure and current MRR above $1.6k (roughly $20k+ ARR) is eligible for a TAM book. RevOps assigns eligible accounts at each quarterly book review, so that TAM coverage is close to complete after every review. There are some rare exceptions. A TAM doesn't need a qualified opportunity to be on an account.

A TAM being on an account isn't the same as a TAM working it. A book is 75–100 accounts, and the TAM actively works an account only when both of these are true:

- The account has the `tam focus` tag in Customer Analytics
- The TAM and CSM have done a joint account plan, documented in Customer Analytics

No tag means the TAM isn't working the account, even if their name is on it, and the CSM drives it alone. With the tag, the TAM leads the expansion work for that period, and the CSM still owns the relationship and stays close. When the TAM's work wraps up, the tag comes off and nothing changes for the CSM.

TAMs don't roll off accounts. A TAM stays on an account until it leaves the book for a qualifying reason (see [removing a TAM from an account](#removing-a-tam-from-an-account)). The CSM is there the whole time.

When both are on an account, who does what is covered in [CSM + TAM rules of engagement](/handbook/growth/sales/csm-tam-overlay-coverage).

### A note on primary products

We used to route accounts between TAM and CSM based on primary product adoption (Session Replay, Feature Flags, Error Tracking, tracked in Vitally as `Paying for <Product Name>`). That was the old model. Product count is still a decent rough signal, since an account paying for all three is often closer to saturated. Rather than using a strict product adoption method, we rely on the framing in [how to evaluate an account's revenue growth potential](/handbook/growth/sales/evaluating-growth-potential) to determine if there's actually expansion potential.

### Churn saves

An at-risk account follows the [risk mitigation and churn prevention](/handbook/growth/sales/risk-mitigation-and-churn-prevention) playbook, same as always. Flag early with the Churn Risk tag, dig into the why, and run the save.

The CSM owns the save, unless it's one of the TAM's focus accounts. Then they work it together, and neither should assume the other is handling it.

An account going at risk is also not a reason to make it a focus account. Churn saves are generally not a legitimate TAM opportunity. Risk stays with the CSM unless there's a commercial lever (pricing, contract shape, a competitive bake-off) or a genuine expansion opportunity qualifies through the normal path.


### Competitive renewal

Where we know a competitor is being evaluated ahead of renewal time, bring in the account's TAM. CSMs should be having renewal conversations early (3 months out from the renewal date), and the TAM joins as soon as that process starts, so we can compete hard to win the renewal.

> Bringing a TAM into a competitive situation 30 days from a renewal isn't enough time to meaningfully impact the competitive evaluation.

### Below $20k

Accounts below $20k don't get a CSM or TAM. The [coverage map](/handbook/growth/sales/customer-journey#coverage-map) covers who (or what) handles them, including Growth TAM coverage and automation.

---

## Account ownership in Customer Analytics

Customer Analytics is the source of truth for account ownership. Billing and Salesforce get owner changes from Customer Analytics. The sync goes in one direction only: Customer Analytics to billing to Salesforce. A change shows in Salesforce in 5-10 minutes.

### Assigned is not the same as owned

**You are considered assigned to the account in Customer Analytics when you are assigned to the correct field (account executive, csm, etc)  and relevant tags are applied to the account.** 

Only accounts assigned to you count toward quota and commission.

### Automated assignments are temporary

The Salesforce round robin and the <PrivateLink url="https://github.com/PostHog/lead-gateway">lead-gateway</PrivateLink> assign accounts automatically (see [task assignment logic](/handbook/growth/sales/crm#task-assignment-logic)). This assignment also shows in Customer Analytics, but it makes you a temporary owner only. If you disqualify the task or unassign yourself in Salesforce, Customer Analytics removes you from the account.

A human assignment in Customer Analytics stays. If a person assigned you in Customer Analytics and you unassign yourself in Salesforce, Customer Analytics makes you the owner again in approximately 5 minutes. To come off the account, unassign yourself in Customer Analytics and remove any relevant tags.

Do not change the owner in Salesforce. For an account that Customer Analytics controls, Customer Analytics writes over the Salesforce owner. An account without a PostHog organization is not in Customer Analytics, so you can manage it in Salesforce. If the account gets a PostHog organization later, the Salesforce owner becomes the owner in Customer Analytics.

### Technical Account Managers

- RevOps assigns you as the TAM on the account in Customer Analytics. TAMs and team leads don't set this. See the [TAM book of business rules](/handbook/growth/sales/how-we-work#tam-book-of-business-rules).
- You add the `tam focus` tag yourself to the accounts you're actively working (see [TAMs are an overlay](#tams-are-an-overlay)).

### Technical Account Executives

- Your TAE assignment comes from Salesforce automatically. The `AE Managed` tag does not.
- Add the `AE Managed` tag in Customer Analytics yourself, with approval from your team lead. Without it, the account does not count toward your quota.

### Ownership history

The `system.account_relationships` table keeps the history of all account relationships. Each row is one person in one role on one account:

- `started_at` is the date the relationship started.
- `ended_at` is the date the relationship stopped. It is empty while the relationship is active.
- `definition_id` joins to `system.account_relationship_definitions` for the role name. `account_id` joins to `system.accounts`.

Use this table to find who owned an account at a given date.

---

## TAM book balance

RevOps builds and balances TAM books. An account is eligible for a TAM book if it has 9+ months of tenure and current MRR above $1.6k (roughly $20k+ ARR). Books come out at roughly 75–100 accounts per TAM.

RevOps assigns eligible accounts in this order:

| Priority | Criterion | How it works |
| :---- | :---- | :---- |
| 1 | Region | EU/JAPAC accounts go to EU TAMs, NAM to NAM. Timezone preferred within the region. |
| 2 (50% weight) | MRR band | Balance across $1.6k–3k / $3k–5k / $5k–10k / $10k+ |
| 2 (50% weight) | Tenure band | Balance across 9–12 mo / 13–24 mo / 25+ mo |

Assignments are round robin, and total beginning ARR should be roughly equal across books. TAMs and team leads can't request specific accounts. See the [TAM book of business rules](/handbook/growth/sales/how-we-work#tam-book-of-business-rules) for how a book counts toward commission.

## CSM book balance

CSM books target around $2.5M ARR and are balanced by account size as well as total ARR. Book targets are covered in [how the Customer Success team works](/handbook/customer-success/how-we-work#book-of-business).

If your book is outside the current target at quarter start, work with your team lead to rebalance it.

## Adding a TAM to an account

There is no CSM to TAM handoff anymore, because the CSM never leaves. Most CSM accounts already have a TAM in their book (see [TAMs are an overlay](#tams-are-an-overlay)). So "adding a TAM" usually means getting the TAM who's already on the account to work it as a focus account.

Anyone can flag: the CSM, a TAE, support, or automated alerts. Before you flag, use the [growth potential framework](/handbook/growth/sales/evaluating-growth-potential) to check that there is a real expansion opportunity. How you flag depends on whether the account has a TAM:

- **The account has a TAM.** Add a Customer Analytics note that tells the TAM what you saw, and post it in the internal channel you share with them. The TAM qualifies the opportunity and decides whether it becomes a focus account. If it does, you write the joint account plan together and the TAM adds the `tam focus` tag.
- **The account has no TAM yet**, usually because it's under 9 months of tenure. Add the `tam overlay needed` tag and a note. RevOps reviews these at the quarterly book review. Until a TAM is assigned, the account stays CSM-only, so keep working the opportunity.

Either way, whoever qualifies the opportunity documents the answer in Customer Analytics. A documented "no" is still useful. It stops the next person re-litigating the same idea in 3 months.

We track coverage in Customer Analytics with the CSM account relationship for the base layer, the TAM field for the TAM's book, and the `tam focus` tag for the accounts the TAM is actively working.

### When to request an overlay

Every $20k+ account has a CSM, so every customer has someone who knows them. On a CSM account, a TAM's job is selling expansion nobody on the customer's side is driving yet, like a new team, a new budget, or replacing a competitor. The account stays a focus account while there's more of that to work.

An overlay isn't extra coverage. If an account needs more hands, ask your team lead first, then bring in another CSM, an FDE, or exec support.

An account's size doesn't make it a focus account on its own. [Top 40 accounts](#top-40-account-management) and [TAE handovers](#handing-over-customers) have their own rules.

**Who's pushing decides who works it.**
- **The customer is pulling.** They're asking for a trial, asking how to switch, or they already want it. The CSM works it, at any size, competitor swaps included.
- **We're making the case.** We have to find the budget, or get a new team or an exec to care. That's TAM work: multi-threading, exec relationships and deal structuring are what they do best.

CSMs can and should push too. Flag it to the TAM when the push needs more than you can give alongside your retention work, usually because it's stalled on a person or a budget rather than on the product. If it's unclear which side an opportunity sits on, flag it and let the TAM decide.

A quick litmus test to assess whether you can carry it yourself: can the people you already work with turn this on? If yes, keep going. If it has to go up the chain or across to another team, consider a TAM.

Flagging is part of the CSM role: a short note with the context. Whether it becomes a focus account is the TAM's call, and they own it.

Flag a TAM when a significant expansion opportunity is qualified, and we're the ones pushing it. It's a meaningful expansion rather than a small add-on, and your retention work on the account doesn't leave enough room to drive it. It's your call: if scoped extra help on expansion is in the customer's interest, bring the TAM in to push it over the finish line.

**What counts as a qualified expansion opportunity?**
If all of the below are true:
- **There's a real use case and someone who'd own it.**
- **Someone on the customer's side is interested.** The CSM has already pitched it, you know what they use today and why. If they've said no, respect it and bring it up again only when it comes up naturally.
- **If the expansion opportunity has stalled, it's because of a person on the customer's team, not the product.**  If no one on the customer's team owns the decision to turn off an existing competitive tool, that's a good problem for a TAM to jump in. If they need a feature we don't have, that's a PR or workaround for the CSM. 

**When not to flag a TAM**
- A single cross-sell that comes up naturally, or a customer who already wants to adopt one product after you pitch it.
- A large, risky, or very active account with no expansion opportunity. If the account needs more hands to de-risk, ask your team lead first, then bring in another CSM, an FDE, or exec support.
- A customer who doesn't reply to the CSM. A TAM just gives them another person to ignore. Work out why they've gone quiet first.
- Churn risk. De-risking an account is CSM work. See [churn saves](#churn-saves).
- The account is being right-sized (tagged `cost optimizing`). [Pause expansion work](/handbook/growth/sales/risk-mitigation-and-churn-prevention#implementation-health) until they're at their target monthly spend.
- You've identified other teams that could adopt PostHog, the customer uses a competitor for something we do, or they've just raised a funding round, acquired a company or gone on a hiring push. These are signals to do more discovery first. 

Renewals and top-ups are separate: bring the TAM in as soon as your process starts, without these criteria. A [competitive renewal](#competitive-renewal) is the same. It's a narrower engagement where the TAM is there to help win the renewal, not to work several expansion opportunities over the long term.

#### Before you tag the account

Do what you can first. Then have an answer for: **what would a TAM take on that I can't?** Show what you've done and where you've hit the limit of what you can take on alongside your retention work.

If all of the above checks out, flag it as described in [adding a TAM](#adding-a-tam-to-an-account): a note and an internal channel post to the account's TAM, or the `tam overlay needed` tag if there's no TAM yet.

What exactly counts as time to flag a TAM is still being worked out. Until there's a clearer rule, use the interim format in [when to flag a TAM](/handbook/growth/sales/csm-tam-overlay-coverage#when-to-flag-a-tam-and-what-success-looks-like): one line in the internal channel with how confident you are.

Here's what your note in Customer Analytics could look like. This isn't a hard requirement - use it as a concrete way to sense check your request. 

```
Title: TAM flag [YYYY-MM-DD]
Account: [account]

Why a TAM:
[ ] We're pushing this, not the customer: what we'd have to do (find budget, reach a new team, get an exec to care)

The opportunity (this is what the overlay is measured on):
- [product] — use case — who'd own it

If known:
Estimated new ARR, and how you got the number
Pain: what problem this solves for them
Economic buyer: who controls the budget
Champion: who's pushing for it internally
Competition: what they use today, incl. doing nothing

What I've tried: pitches, calls, links

The opportunity is qualified (check all):
[ ] Real use case and someone who'd own it
[ ] Someone on the customer's side is interested: pitched, current tool known, no explicit rejection from the customer
[ ] If stalled, the stall is on a person, not a missing feature
Next step: what the TAM should do first
```

#### Capacity

A TAM has 75–100 accounts in their book and actively works roughly 10–15 of them at a time. So a good flag won't always become a focus account straight away. If the TAM can't take it on now, they say so and say when they expect to, and the account stays with you in the meantime. Keep working the opportunity.

For an account with no TAM, RevOps reviews `tam overlay needed` requests at the quarterly book review, and adds accounts mid-quarter only in special cases.

When the TAM starts working the account, it might be useful to tell the customer what they're there for (for example, "joining to help explore error tracking with your platform team"), so it reads as an addition with a clear purpose, not a salesy fishing trip. See [kicking off the overlay](/handbook/growth/sales/csm-tam-overlay-coverage#kicking-off-the-overlay) for guidance on kicking off an overlay.

#### What good looks like

This section covers flags a CSM raises. Focus accounts the TAM picked without a CSM flag aren't measured here.

The number of flags isn't the goal. Each quarter, we look at two things:

1. **Is each flag doing its job?** Of the flags that became focus accounts, how many turned the opportunity named in the note into closed-won expansion. Only that opportunity counts, so the focus work is judged on what it set out to do.
2. **What happens without a TAM working it?** Track the flags that were declined or had to wait, and what happened to their opportunities. There won't be many, and TAMs will naturally take the strongest ones first, so the two possible results don't mean the same thing:
    - **The declined or waiting ones close about as often as the accepted ones.** They were the weaker requests and did just as well, so the TAM's focus probably isn't adding much.
    - **The accepted ones close more often.** That's a good sign, though TAMs may also have taken the best requests, so read it alongside measure 1.

    Either way, it doesn't prove anything on its own, but it's a useful signal for the quarterly reviews.

We count from Q1 2027, and only flags a CSM raised.

The request note is the record. At the end of each quarter, TAM and CSM team leads review the flags together: which were taken or declined and why, what closed, and what happened to the ones declined. TAM team leads then share it in public in Slack. We change these criteria based on what that shows.

---

## Removing a TAM from an account

A TAM dropping an account from their focus group is a tag change (`tam focus`), not an allocation change. The account stays in their book, and the CSM keeps driving it.

TAMs and team leads can't remove accounts from a TAM book. An account only leaves a book when it churns for a reason outside the TAM's control, such as:

- Company shutdown
- Acquisition by a company that isn't a PostHog customer, leading to churn
- Account transfer following a customer acquisition

At the end of each quarter, RevOps and Ben decide which accounts fall into this bucket. Contracting accounts stay in the book. See [TAM book of business rules](/handbook/growth/sales/how-we-work#tam-book-of-business-rules) for how this affects commission.

When a TAM leaves PostHog, accounts they actively worked are redistributed to other TAMs. Actively worked accounts that are at risk (usage down 15% month over month for two consecutive months) are reviewed by RevOps and can move to CSM-only coverage instead.

### Keeping the context with the CSM

When a TAM comes off an account, or a focus account goes back to the CSM, the CSM stays on, so nothing about the customer relationship changes from their side. But the TAM knows things the CSM doesn't, and that context has to land somewhere before they leave:

- **A handover note in Customer Analytics** covering: what expansion plays were run and how they went, commercial context (discounts given and why, anything promised, credit terms), open threads, who the real decision makers are, and who on the customer side owns the renewal (champion or procurement, and how the last one went). Use the [handover note skill](https://github.com/PostHog/skills/tree/main/skills/team/product-led-sales/account-handover).
- **A 15 minute call with the CSM** to cover what's not in the data. Politics, sensitivities, what you'd try next if a new opportunity shows up.
- **The Slack channel stays open.** The CSM keeps it. Don't archive it. Channel archival only applies when an account exits managed coverage entirely.
- **Removing the TAM in Customer Analytics.** Once the note and call are done, RevOps clears the TAM field from the account. For a focus account going back to the CSM, the TAM removes the `tam focus` tag instead.

If the same account gets a qualified opportunity later, it goes back through the normal flag and qualification path. The handover note is what lets the next TAM (maybe you) pick it up fast.

### What is NOT a valid reason to come off an account

Low engagement or an account being difficult is not a reason to come off. That's the job. Specifically:

- Account doesn't respond to your outreach
- Champion left and you haven't re-established relationships
- Low user activity or poor health score
- You don't like working with them / they don't like you

If an account is struggling on these dimensions, that's a signal to invest more. Only qualifying churn removes an account from a book.

---

## Doing the allocation

Each quarter, RevOps reviews TAM books and CSM team leads review CSM coverage. RevOps makes all TAM assignment decisions; CSM allocation requires team lead approval.

### TAM allocation

At the end of each quarter, RevOps reviews:

1. **Accounts tagged `tam overlay needed`** that are waiting for a TAM
2. **Eligible accounts with no TAM** (9+ months tenure, MRR above $1.6k). The aim is that every eligible account has a TAM after the review, with rare exceptions.
3. **Accounts that churned for a qualifying reason**, which RevOps and Ben remove from books

Once the decision is settled, RevOps assigns the TAM in Customer Analytics and removes the `tam overlay needed` tag.

To request CSM coverage, add:

- `csm overlay needed` when you are keeping the account but need CSM support
- `csm handover needed` when you are handing the account over to a CSM

### CSM allocation

Every $20k+ account should have a CSM. At the start of each quarter, CSM team leads will review:

1. **The <PrivateLink url="https://us.posthog.com/code/canvas/55b93018-aa64-4d36-9996-7b9415a043fd/01a0425d-ad76-7a59-9f74-e77d73a9a30a">Uncovered customer backlog</PrivateLink> canvas** to find accounts without a CSM
2. **Accounts tagged `csm overlay needed` or `csm handover needed`** that need a CSM assigned
3. **CSM books outside the current target** to identify which accounts should be rebalanced

For accounts with no previous owner, the account's `region:` tag says which team covers it (see [Populating a new CSM's book](/handbook/growth/sales/team-leads#populating-a-new-csms-book) for the split). A <PrivateLink url="https://us.posthog.com/project/2/workflows/01a0f236-2838-0000-c88f-a93386ab224a/workflow">daily workflow</PrivateLink> tags $20k+ accounts that have no CSM and no region tag yet. For `region: multi-region` or no tag, the team lead decides. The relevant team lead then assigns the CSM in Customer Analytics. Once the CSM is assigned, a <PrivateLink url="https://us.posthog.com/project/2/workflows/01a00fc0-0f90-0000-6aa7-b78a941c08cb/workflow">workflow removes the tags automatically</PrivateLink>.

To request a TAM for an account that doesn't have one yet, add the `tam overlay needed` tag in Customer Analytics. If the account already has a TAM, flag it to them instead (see [adding a TAM](#adding-a-tam-to-an-account)).

### Mid-quarter TAM changes

TAMs can't add accounts to their book or remove them. Accounts normally enter a book at the quarterly review. RevOps adds accounts mid-quarter only in special cases, for example when a TAM leaves. An account added mid-quarter counts as though it was in the book from the start of the quarter, with no proration.

If you're assigned an account with a previous owner, work with them on a proper handover.

---

## Top 40 account management

Our highest-spend customers (~Top 40 by ARR) get special consideration. RevOps makes TAM assignment decisions on these accounts, the same as on every other account.

---

## Handing over customers

To help the new owner hit the ground running, we should make sure the customer is in a good state and a warm introduction happens.

If the account is at $20k+ in usage-based ARR or on a non-legacy Enterprise plan, the TAE handoff always goes to a CSM. Signing a prepaid or annual contract doesn't trigger the handoff by itself: the account needs to be onboarded and consuming at the $20k threshold. The handover typically happens around 3 months after the initial credit purchase, or 12 months after the initial credit pre-purchase if the TAE retains the account against a specific opportunity (see the [journey page ownership rules](/handbook/growth/sales/customer-journey#ownership-rules)). If a qualified expansion opportunity exists at handover, a TAM is added at the same time. If usage is still under the threshold at the 3 month mark, the TAE hands the renewal opportunity over to the relevant CSM team lead to work the renewal and monitor the account. The team lead is responsible for ensuring the renewal is managed by a CSM as per the [renewal handbook guidelines](/handbook/customer-success/renewals#when-to-start). The team lead is not responsible for support or proactive adoption work. Once the account reaches $20k+ in usage-base ARR, it will be queued for a CSM's book.

TAM add and removal aren't handoffs, since the CSM stays throughout. See [Adding a TAM](#adding-a-tam-to-an-account) and [Removing a TAM](#removing-a-tam-from-an-account) above.

> For accounts who will be landing at $100k+ a year or have high expansion potential after the initial deal, we should involve a TAM early in the process to ensure a smooth transition. See the section further down this page on how this works.

- When judging growth potential, use [how to evaluate an account's revenue growth potential](/handbook/growth/sales/evaluating-growth-potential)
- When in doubt, ask yourself: do I see this account growing in the next year? If not, it doesn't need a TAM

For handover to take place there should be an Account Plan (saved as a note on the account in Customer Analytics) and the customer should have been onboarded properly to the products they are currently paying for.

> All open invoices should also have been paid before handing over. It makes sense to use existing relationships to chase payments, rather than the new owner's first action needing to be chasing payments/suspending access for non-payment.

> For TAE accounts being handed over to a CSM, add the `csm handover needed` tag in PostHog Customer Analytics and flag it with the relevant CSM team lead. There's no need to wait for the end of the quarter. The team lead will review the plan and current state of the customer, then assign a new owner with Simon's approval.

### Account Plan

Every account being handed over should have an up-to-date [Account Plan](/handbook/growth/sales/risk-mitigation-and-churn-prevention#quarterly-account-planning) saved as a note in Customer Analytics. The existing owner should ensure that this is current and schedule a handover call to walk through it with the new owner. Feel free to push back and ask for it as the new owner if this doesn't happen! Ask your team lead or <TeamMember name="Simon Fisher" showOnlyFirstName /> for help with this if you're not getting the information you need from the previous owner.

### Product Onboarding

Before handing over a customer, the existing owner needs to ensure that the customer is onboarded properly to the products they are paying for. We should first ensure that they are only paying for what they need to as detailed in the [health checks](/handbook/customer-success/health-tracking) section of the handbook and then ensure the following steps have been completed, depending on the products they are paying for:

> This is an initial pass at what good onboarding looks like for each product. We will refine this checklist as we learn what works.

#### General principles

- They are aware of how to get support both via Slack and in-app and where in-app is more appropriate.
- They have the correct owners and admins set up in their PostHog organization.
- We have the correct finance contact details in Stripe.

#### Product analytics

- They have set up tracking, implementing posthog.identify() and posthog.group() correctly where appropriate.
- They are aware of the difference between anonymous and identified events.
- Event capture is tuned and automatic events have been turned off where not wanted.
- We have completed training for the core user base, so that they are aware of concepts such as Actions, Cohorts etc.
- They have set some insights and dashboards aligned with their use case for PostHog.

#### Session replay

- They have set up tracking using posthog-js.
- They are aware of the different recording controls and how to use them.
- They have implemented privacy controls where necessary.
- We have completed training for the core user base so that they know how to find specific recordings, as well as navigate from other products to session replays (e.g. from a funnel)

#### Feature flags

- They understand how to integrate feature flags into their workflow.
- Feature flag calls are implemented correctly so as not to artificially inflate the bill.
- They understand the current targeting mechanisms which are available.
- We've conducted training on how to set up Feature Flags and Experiments.

#### Data warehouse

- They have connected up the sources they need to.
- They are aware of the difference between incremental and full sync and the impact on billing.
- We've conducted training on using SQL in PostHog, creating views and joining on person data.

#### Error Tracking

- They have set up tracking using posthog-js.

---

## Account handover checklist 

Every account handover should include a 15-30 minute call between the outgoing and incoming owner. This checklist helps you prep for that call and make sure nothing falls through the cracks.

### When to use this

- When a TAE-led customer is being handed over to a TAM after the initial contract is signed
- When a TAM is taking over an account from another TAM or TAE mid-lifecycle
- As a prep guide for the 15-30 minute handover call between outgoing and incoming owner

### Before the handover call

The incoming TAM should prepare by reviewing the following in Customer Analytics and SFDC before the call, so the handover conversation can focus on context that *isn't* in the data.

#### Self-serve research (do this first)

- [ ] **Customer Analytics account overview** – review the account profile and available customer context
- [ ] **Billing & contract details** – annual plan dates, credit balances, discounts, renewal date, billing limits
- [ ] **Product adoption** – which products are they paying for? What's underutilized?
- [ ] **Usage metrics** – active users, project count, Feature Flag requests, Session Replay volume, insight/dashboard engagement
- [ ] **Support history** – recent tickets in <PrivateLink url="https://us.posthog.com/project/2/support/tickets">PostHog Support</PrivateLink>, tags, priority, resolution status
- [ ] **Conversations & notes** – read all Customer Analytics notes, meeting summaries, and conversation history
- [ ] **Customer Slack channel** – scan the shared channel for who's actually active on the customer side, what issues have come up, and any open threads worth asking the previous owner about. This is often where the most useful context lives.
- [ ] **Internal Slack discussions** – search our own Slack (outside the shared channel) for mentions of the customer. Engineering debates, pricing conversations, support escalations, and context from the previous owner often surface things that were never written down in Customer Analytics.
- [ ] **SFDC opportunity** – deal value, stage, next steps, close date
- [ ] **Admin emails & user list** – identify who's active, who has admin access, what domains are in play
- [ ] **The customer's product** – sign up or browse their website. Understand what they do and how they make money

Prepare questions based on gaps in the data. The handover call should focus on things you *can't* learn from Customer Analytics.

### Handover call agenda

This isn't an exhaustive list and not every item needs to be covered every time. Use your judgment based on what's relevant to the account.

#### 1. Relationships & people

This is the most valuable part of the handover – relationship context doesn't live in any tool.

- [ ] **Who is the champion?** Name, role, communication style, what motivates them
- [ ] **Who is the economic decision-maker?** Who signs off on renewals and expansion?
- [ ] **Who are the power users?** Engineers, PMs, analysts – who lives in PostHog daily?
- [ ] **Org structure?** Parent/subsidiary dynamics, relevant teams, reporting lines
- [ ] **Any recent people changes?** Champions who left, new hires, reorgs
- [ ] **General vibe?** Easy to work with? High-maintenance? Responsive or hard to reach?
- [ ] **Preferred communication style?** Slack-first? Email? Regular calls or async?
- [ ] **Has the customer been told about the handover?** If not, agree on how to introduce the new TAM

#### 2. Commercial context

- [ ] **Open proposals or negotiations** – anything in-flight that needs immediate follow-up?
- [ ] **Renewal strategy** – what's the plan? Any risks?
- [ ] **Renewal ownership** – who on the customer side owns the renewal, the champion or procurement? How long did the last one take?
- [ ] **Discount/credit context** – why were discounts given? What was promised?
- [ ] **Budget & procurement** – annual budget cycle, procurement process, finance contacts
- [ ] **Expansion potential** – realistic growth ceiling? New teams, new brands, new products?

#### 3. Technical & product state

- [ ] **Implementation maturity** – basic tracking or advanced setup?
- [ ] **Known technical issues** – open bugs, workarounds, or frustrations?
- [ ] **Integration landscape** – what else are they using? Any competitors still in play?
- [ ] **Product gaps** – feature requests or limitations that are blockers? Note any features with committed delivery timelines from our product teams
- [ ] **Onboarding completeness** – per the [onboarding checklist](/handbook/growth/sales/account-allocation#product-onboarding), which products are properly onboarded?

#### 4. Risks & opportunities

- [ ] **Top risks** – what keeps you up at night? Champion risk, competitor risk, budget risk?
- [ ] **Top opportunities** – lowest-hanging fruit for expansion or deeper adoption?
- [ ] **Unfinished business** – anything you wanted to do but didn't get to?
- [ ] **Anything I should avoid?** Sensitive topics, past friction, internal politics?

### After the handover call

#### Immediate actions (within 1 week)

- [ ] **Update Customer Analytics** – ensure New Owner property is set, update account plan note with handover context
- [ ] **Save an account plan** – create or update the [account plan](/handbook/growth/sales/account-planning) as a Customer Analytics note, incorporating handover insights
- [ ] **Introduce yourself to the customer** – warm intro (ideally the TAE introduces you) or cold intro via Slack/email
- [ ] **Follow up on any open items** – pick up in-flight proposals, unresolved tickets, or pending conversations

### Tips for a good handover

- **Focus the call on what's not in the data.** You can read Customer Analytics yourself – use the call for relationship context, political dynamics, and unwritten history.
- **Ask "what would you do next if you were keeping this account?"** This often surfaces the most actionable insight.
- **Move fast on your intro.** The longer the gap between handover and first contact, the more momentum you lose.
- **Keep the previous owner in the loop** for the first few weeks if there are open commercial conversations. In some cases they can also serve as a secondary support point for timezone coverage or as an escalation contact.

### Unassign yourself in Customer Analytics

Once the handover is complete, the outgoing owner should unassign themselves from the account in Customer Analytics. This keeps Customer Analytics accurate about who is actually on the account.

---

## Receiving an account as a CSM

CSMs receive every $20k+ account, whether from a TAE at close or when a TAM comes off. Accounts arriving from a TAM should generally be in a steady state: using the products they need, engaged, no major unresolved issues. It's worth looking beyond the surface to make sure that's actually the case. These aren't a rigid checklist. They're things to dig into that can surface problems which are otherwise easy to miss.

### Billing and commercial

- **Open invoices** — verify these have been resolved per the [handover requirements above](#handing-over-customers). You don't want your first interaction with a customer to be chasing payment.
- **MRR trajectory** — is spend steady, declining, increasing, or swinging around? Declining or volatile MRR is worth digging into before you take over.
- **Credit purchases** — if they've pre-purchased credits, does the amount actually line up with what they're spending month to month?
- **Non-standard discounts** — review the contract for anything unusual or undocumented. If discounts exist without clear documentation, get context from the previous owner.

### Product adoption

- **Core product coverage** - see [How coverage works](#how-coverage-works). Receiving accounts with only 1 core product adopted is normal. It just means the previous owner determined there isn't a realistic path to expand right now, and that reasoning should be documented.
- **Deployment health** — if the customer doesn't have basic recommendations in place (e.g. session replay minimum duration, high identify call volume), that's a flag. Check the [customer deployment health check guide](/handbook/customer-success/health-checks) and the Metabase dashboard to assess this. The [product onboarding checklist](#product-onboarding) is also a good reference for what "properly set up" looks like.
- **Unexplained usage changes** — big spikes or drops that aren't documented, or where there's no record of a conversation with the customer about them. These can indicate problems nobody's looked into yet.

### Engagement

- **One-sided relationship** — is there a pattern of outreach from our side with no customer engagement? If it's been a one-sided conversation, understand why before you take over.
- **User concentration** — is usage concentrated among fewer than 3 users? That's inherently risky. Have there been attempts to engage beyond those users? If so, why haven't they been successful?

### Account documentation

- **Account plan** — one should already exist per the [handover requirements above](#account-plan). Check that it's actually there and current — don't assume.

### Lower priority

Worth being aware of, but less likely to be blockers:

- **Open support tickets** — any unresolved tickets or known frustrations with specific products?
- **Upcoming features** — anything in the pipeline that's relevant to this customer and worth proactively sharing?

### Pushing back

If you're seeing multiple flags — declining usage, no engagement, concentrated users, missing account plan — push back. An account with several of these signals isn't in steady state and probably needs more work from the previous owner before it's ready for CSM. Talk to <TeamMember name="Dana Zou" showOnlyFirstName /> if you're unsure whether to accept an account.

---

## High potential customers

For TAE-led customers who will be landing at $100k+ a year or have high expansion potential into new product areas, we should introduce a TAM earlier on than normal.

The prime time for this is when the technical win is confirmed - the TAM should be introduced to the customer by the TAE in an evaluation or POC wrap-up call when we know that the customer has selected PostHog.

The introduction is purely for relationship building and continuity purposes so that the TAM can hit the ground running with the customer after the initial credit pre-purchase is signed. It's still on the TAE to work with the customer on the deal, and as such only the TAE will be recognized on the initial deal for commission purposes. After the initial deal is closed won the TAM will take over the account in their book of business.

The TAE and TAM should use their overlapping time to work with the customer on a documented onboarding plan per the above guidance.
