---
title: CSM + TAM rules of engagement
sidebar: Handbook
showTitle: true
---

On accounts above $20k, the CSM is the base layer: they own the relationship, the technical health of the account, and are the first line for anything the customer raises. TAMs are an overlay. They have context on every account in their book, and go deep on the ones where there's a commercial reason to.

From Q1 2027 there are three sales roles a CSM can share an account with, and they engage differently:

- **Expansion TAM:** carries a book of 75–100 accounts and is measured on net usage growth across it. They can't go deep on all of them, so they work a focus group of roughly 10–15 closely and keep enough context on the rest to step in when an opportunity shows up without feeling like a stranger to the customer. Their focus accounts carry the `tam focus` tag in Customer Analytics and have a joint TAM + CSM account plan there. No tag means the TAM isn't actively working the account, even if their name is on it.
- **Growth TAE:** works accounts in their first 3–9 months of paying, mostly below $20k, from a scored pool. Usually no CSM yet. When a Growth TAE account crosses into CSM coverage, the Growth TAE hands it over rather than overlaying.
- **New business TAE (Technical Account Executive):** owns accounts for their first 3 months of paying. A TAE keeps an account past month 3 only with an open opportunity in Salesforce, for up to 180 days from when they opened it. Not an overlay role; if a TAE is on one of your accounts there's a deal in flight and they lead it.

Everything below is about the Expansion TAM overlay unless it says otherwise. For how accounts get a TAM in the first place, see [account allocation](/handbook/growth/sales/account-allocation).

## tl;dr

- The CSM is the default owner on every account. The TAM is never the first line of defense.
- Every account gets a light baseline: the customer has met both of you and knows roughly what each does (CSM: making it work and keeping it; TAM: growing it), both of you are in the customer channel, you share an internal channel where you discuss the account in public, both are invited to meetings as optional, and there's a shared account map.
- Depth beyond that depends on the kind of account. Strategic accounts get the full model: shared account plan and monthly sync. Most accounts get the baseline and nothing more until something happens.
- The TAM is pulled in the moment the CSM's renewal or top-up process starts, so trials and cross-sell can be part of the commercial conversation.
- When you're both active: TAM leads the commercial play, CSM leads the technical and relationship work, and you log what you're doing in Customer Analytics so the other can see it.

## Who covers what

| | CSM | Expansion TAM | Growth TAE | New business TAE |
|---|---|---|---|---|
| Accounts | Every account above $20k (in the Q1 bigger-books pilot, volunteer CSMs carry 60 accounts in the US and 45 in the EU) | 75–100 accounts; focus group of ~10–15 tagged `tam focus` | Accounts 3–9 months from first paid bill, from the growth pool | First 3 months of paying, longer only with an open opportunity |
| Measured on | NRR and churn on the book | Net usage growth on the book | New paid growth from the pool | Closed deals |
| Default on the account | Yes | No | Yes, until a CSM is assigned | No |
| Handles support and health | Yes | No | Yes, while no CSM | No |
| Leads pricing, contracts, renewals, annual conversions | Runs the process, brings the TAM in at the start | Leads the commercial conversation once in | Yes | Yes |
| Introduced to the customer | Always | Yes, on every account, lightly | Yes | Yes |
| In the customer channel | Yes | Yes, active as needed | Yes | While the deal is live |
| Invited to customer meetings | Yes | Yes, marked optional unless required | Yes | While the deal is live |

## Every account gets a map

The reason a TAM can keep context on 100 accounts is that the context is written down in one place. Every account gets a map, whether or not a TAM is assigned yet. It has three parts:

- **A use case and product-use map:** what the customer is trying to do, which products they use for it, and which they don't. Scouts can draft most of this from usage data.
- **A stakeholder note:** who the champion is, who owns what, who to avoid emailing.
- **The qualitative read:** the part no scout can produce, and the part the TAM most needs. Five short answers from whoever knows the account:
  - Which products they love among the ones they use
  - Which ones they use but are indifferent to, don't like, or have stopped using
  - Whether you think there's appetite to expand at all
  - What you think they'd bite on next
  - Which long-shot, vision-style pitches could land within a year

Scouts draft the first part; a human (the CSM by default, since they know the account) verifies it and writes the other two. It lives in Customer Analytics. The TAM reads the map before they do anything on the account; the CSM updates it when something changes. If the map is wrong, that's the first thing to fix, before any outreach.

Over time the maps across a book should show which products accounts of a similar shape adopt next. That's a bonus, not the job; write the map for the account in front of you.

## The overlay by kind of account

### The baseline, on every account

Whoever already has the relationship (usually the CSM) introduces the other, with light expectation-setting: the CSM is here to make PostHog work and keep working, the TAM is here when there's something to grow into. Both are in the customer channel. You share an internal channel for the account, and that's where the two of you talk about it, in public rather than in DMs. Both are on meeting invites as optional. The map exists. That's it. No fixed sync, no plan, unless the account is one of the kinds below.

### Strategic accounts (Top 40, $100k+, or named bets)

The full model, unchanged from before: both people are active, there's a shared account plan, and a monthly sync. The CSM drives the relationship; the TAM drives the commercial plan with the CSM. Both join QBRs and renewals. Everything in "Kicking off", "Staying in sync", and "How you create value together" below applies.

### Focus accounts (the TAM's working group, roughly 10–15)

The TAM has a specific play in mind: a product the account should adopt, a usage pattern to grow, a contract to restructure. Before the TAM starts, the two of you write a joint account plan in Customer Analytics and the TAM adds the `tam focus` tag. When the play wraps up, the tag comes off and nothing changes for the CSM. The CSM keeps driving the main relationship; the TAM joins the calls that the play needs and is already a known face because of the baseline. Sync as the play needs, not on a fixed cadence. The conversation between the two of you lives in the internal channel and Customer Analytics notes, not in DMs.

### Nurture accounts (the rest of the TAM's book)

The baseline and nothing more. The CSM owns everything the customer sees. The TAM's contribution is signals (scouts, usage changes) and campaign-style outreach across the group, and they'll move an account up to "focus" when a signal fires or the CSM flags something. Don't ask the TAM to join calls here; do keep the map current so they can read it.

### At-risk accounts

Churn risk is the CSM's. The TAM joins when the lever is commercial (pricing, contract shape, a competitive bake-off) and the CSM asks. On unengaged accounts the TAM doesn't handle support or respond to inbound at all; that's the CSM's or the support team's.

## What the CSM focuses on

- Day-to-day relationship, support escalations, and account health
- Instrumentation quality, cost efficiency, and adoption of what they already pay for
- Widening the relationship: new champions, new teams, intros
- Churn risk, early and late
- Running renewals and top-ups, with the TAM in from the start
- Keeping the account map and Customer Analytics current so the TAM can work from them without a call
- Flagging growth potential to the TAM the moment you sense it, with a confidence score (see "When to flag a TAM")

## What the TAM focuses on

- The commercial plan on focus and strategic accounts: pricing, contracts, annual conversions, product trials and cross-sell with a dollar number attached
- Triage across the book: who's a focus account this quarter, who's a bet, who's nurture
- Signals and scouts across the whole book, and campaigns to the nurture group
- Exec-level relationships on strategic accounts
- Showing up enough on the baseline accounts (channel, the odd optional meeting) that stepping in later doesn't feel like parachuting
- Handing a clean brief to the CSM when a play is done or an account drops out of focus

## What both focus on

- One shared view of the account in Customer Analytics: the map, who's who, what's been promised, what's next
- Agreeing on who is leading each conversation before it happens
- Expansion that's grounded in what the customer is trying to do, not a product list. See [expansion discovery](/handbook/growth/sales/expansion-discovery).

## What good looks like

- The customer knows exactly one person to go to by default, and that person is the CSM.
- The customer has met the TAM and can say in a sentence why they're there, even on a quiet account.
- You can each read the other's last three notes in Customer Analytics and know what's going on.
- A renewal conversation includes the TAM from the first internal step, not after pricing has been discussed.
- A TAM play on a focus account ends with the CSM owning the result, not a dangling relationship the customer doesn't understand.
- Nobody on the customer side gets two PostHog emails about the same thing in the same week.

## What bad looks like

- The TAM is introduced with no expectation-setting and the customer starts pinging them for support, because they replied fastest once.
- The TAM shows up for the first time at the renewal.
- An internal channel that nobody reads, while the real conversation about the account happens in DMs.
- The CSM pitches a pricing change without telling the TAM; the TAM pitches a product the CSM knows the customer just said no to.
- Cost optimization and expansion outreach land on the same inbox in the same week from two people.
- The map is six months stale and both of you are working from memory.

## Where to expect overlap

- **Day to day:** the customer will ask whoever they last spoke to. Redirect to the CSM unless it's commercial.
- **Renewals and top-ups:** the CSM runs the process and brings the TAM in the moment it kicks off. The TAM leads the commercial part of the conversation. Product trials and cross-sell belong in that conversation, not a separate one.
- **Account health:** CSM owns the read. If the TAM sees a signal the CSM hasn't, they say so in Customer Analytics, not to the customer.
- **Cost efficiency vs. growth:** both are right. Agree on the order (usually: save them money first, then grow) before either of you says anything to the customer.
- **Meetings:** both are invited, optional. Say in the invite who's leading. Two PostHog people on a routine call is fine if there's a reason; two people both taking notes and nobody leading is not.
- **Responsiveness:** TAMs with 100 accounts can't match CSM response times, and shouldn't try. The expectation-setting at intro covers this.
- **Automated comms:** scouts, nurture campaigns, and CSM check-ins can step on each other. Check Customer Analytics for what's scheduled before sending a sequence.
- **Disagreements:** settle them in the internal channel, never in DMs or in front of the customer. Escalate to both leads if you can't.

## Kicking off the overlay

### On every account in the TAM's book

- [ ] The account map and stakeholder note exist in Customer Analytics and the CSM has verified them
- [ ] Internal channel `#customer-[name]-internal` with both of you and both leads
- [ ] Whoever has the relationship introduces the other in the customer channel, with one line each on what you're there for
- [ ] Both of you are on the recurring customer meetings as optional, and every customer event has a description so the other can tell what it's about without asking
- [ ] A joint CSM + TAM booking link exists for the pairing, and it's the one you share when a customer needs both of you (mostly renewals)
- [ ] TAM adds a one-line note: focus, nurture, or bet, and why

### On focus accounts, also

- [ ] TAM and CSM write a joint account plan in Customer Analytics: the play, what "done" looks like, when the TAM will need the CSM
- [ ] TAM adds the `tam focus` tag in Customer Analytics
- [ ] CSM replies with the three things the TAM should know (last conversation, open issues, who not to email)
- [ ] Agree on who leads the next customer conversation

### On strategic accounts, also

- [ ] Shared account plan (org map, task list, this quarter's plan) in the channel canvas
- [ ] A proper intro on a call, with the reason the TAM is there
- [ ] Monthly sync on the calendar

### Get current on the account

Before touching the customer, both of you should have read the map, the last quarter of Customer Analytics notes, the latest health check, and the open support threads. If one of you is new to the account, the other walks them through it in 20 minutes rather than letting them discover it live.

## Staying in sync

| Artifact | Where | Who updates it |
|---|---|---|
| Account map and stakeholder note | Customer Analytics | CSM verifies, both update |
| Account notes | Customer Analytics | Both, after every customer touch |
| Org map and task list | Internal channel canvas (strategic only) | CSM |
| Commercial plan | Customer Analytics note or canvas | TAM |
| Call prep and debrief | Internal channel | Whoever led the call |

- **Work in the open:** talk about the account in the internal channel, not in DMs, so the reasoning is there for whoever picks the account up later.
- **Calendar hygiene:** every customer event gets a description. Both of you are on it as optional unless required. If a customer needs to book both of you, send the joint booking link, not two separate ones.
- **Before a customer call:** whoever leads posts the goal and who's joining. The other adds anything they'd want said or avoided.
- **After:** a short debrief and the next step, in the same thread, within a day.
- **Cadence:** monthly on strategic accounts; as the play needs on focus; none on nurture beyond keeping the map current.

## When to flag a TAM, and what success looks like

**Flag the TAM** when you see growth potential you can't or shouldn't work alone: a pricing or contract conversation, a product the customer should trial with a named buyer, an exec relationship that needs someone whose job is the commercial side, or a renewal or top-up starting. Flag it with a note in Customer Analytics and a post in the internal channel that says what you're seeing. The TAM decides whether it becomes a focus account. If the account has no TAM yet, tag it `tam overlay needed` instead (see [adding a TAM to an account](/handbook/growth/sales/account-allocation#adding-a-tam-to-an-account)).

<CalloutBox icon="IconInfo" title="Still being worked out" type="fyi">

What exactly counts as "time to flag a TAM", and how early, is still being discussed between the CS and TAM leads. Until there's a clearer rule: the moment either of you feels there's an expansion opportunity, post one line in the internal channel with how confident you are. Something like:

> They were talking about making their product easier for agents to use. Probably interested in MCP analytics. Confidence: 9/10.

Share freely at first, even the 4/10s. The point in Q1 is to build a shared sense of which flags turn out to be worth acting on and which were skippable, and you can't refine that without a pile of them. A one-line note costs nothing; a missed renewal conversation does.

</CalloutBox>

**Don't flag one** for churn risk without a commercial lever, for support load, or for a customer who wants an intro to "someone senior". Big and quiet is a nurture account, and the TAM already has the baseline there.

**Success looks like:** on focus accounts, the play landed (the product is adopted and growing, the contract is signed) and the CSM owns the account again with a clear brief. On the book, net usage growth above the quarterly baseline. On every account, the customer has met both of you and could explain in one sentence why each of you is there.

## How you create value together

The overlay works when the CSM's read of the account (who's engaged, what's broken, what they're trying to do) meets the TAM's view of what's commercially possible. The failure mode is treating it as two people splitting one job. Treat it as two different jobs on the same account: one makes the customer successful, the other makes the account grow, and each tells the other what they're seeing.

## Guidelines for stepping on toes

- If you're not sure whether something is yours, ask the other person before you do it, not after.
- If the customer asks you something that's the other person's, answer "let me get you to the right person" and do it the same day.
- If you disagree about the plan, the lead on that conversation decides for that conversation, and you take it to the internal channel for next time.
- If the customer tells one of you something the other needs to know, it goes in Customer Analytics the same day.

This page will keep changing as the model beds in. If something here doesn't match what's working on your accounts, open a PR.

## Related reading

- [Account allocation](/handbook/growth/sales/account-allocation)
- [Customer journey](/handbook/growth/sales/customer-journey)
- [Evaluating growth potential](/handbook/growth/sales/evaluating-growth-potential)
- [Expansion discovery](/handbook/growth/sales/expansion-discovery)
- [TAM excellence](/handbook/growth/sales/tam-excellence)
