---
title: Scaled CS intervention
sidebar: Handbook
showTitle: true
---

The Scaled CS intervention is how we reach higher-paying customers who don't have a PostHog person assigned to them, at the moments when a human can help. Today those moments are billing moments and negative survey answers. A scout (a scheduled agent in our internal PostHog project) watches for them, and a workflow turns each one into a short check-in email from someone on the team, or into a Slack ping for us to act on.

It's separate from the [onboarding program](/handbook/scaled-customer-success/scaled-customer-success-team#onboarding-program). Onboarding is for new accounts and runs as a sequence over their first bills. An intervention is a one-off. It can reach an account that has been with us for years, and we don't own the account afterwards.

An account that got an intervention email is at `Onboarding Intervention` in the **Onboarding Pipeline** property and has the `onboarding intervention` tag.

## Who it reaches

An account is in the audience when all of these are true:

- Its ARR is above $20,000.
- It has no owner: no CSM, TAM, Growth TAM, or Account executive.
- Its next bill (**Forecasted MRR**) is above $1,000.
- It isn't on a Startup or YC plan right now. An account whose plan has ended counts.
- It isn't at `1. New Account` or `2. Onboarding Initiated`. Those accounts belong to the onboarding program.
- It isn't churned or ignored in Customer Analytics.

Any other stage counts, and so does no stage at all. A completed account can get an intervention email, and so can an account we handed to sales more than 28 days ago that still has no owner.

## The billing signals

The `Onboarding:: Scaled CS signals` scout runs once a day and looks for four signals. Its thresholds are fixed, so the scout makes no judgment calls.

| Signal | What counts | The email |
|---|---|---|
| Billing limit hit | A billing limit started dropping a product's data in the last 32 hours. A default limit counts the same as one the customer set. A product that's over its limit but still in its grace period doesn't count yet. Only products on the billing page count. | Names the products, says data sent after the limit is lost for good, and offers to review limits and setup. |
| More visits to the billing page | In the last 26 hours, someone had trouble on a billing page or changed a billing setting. Or people checked a billing limit at least twice in 7 days, with one of those in the last 26 hours. A Replay Vision scanner reads the billing page sessions and tags them. | Asks whether the bill is clear and offers a second pair of eyes on it. |
| Billing limit set | Someone saved a billing limit on a product in the last 26 hours. | Reminds them that a limit stops data capture once it's reached, and offers to review limits and setup. |
| Billing spike | A product's usage spiked and the forecasted bill is at least 1.5 times the last bill. Or, in the last 26 hours, someone was on a billing page looking for the cause of a change in usage or cost. | Says we noticed the increase and offers to look at what's driving it. |

The limit hit signal skips a product the account already hit its limit on in 2 of the previous 3 calendar months. Those customers let that product reach its limit on purpose every month, so the email would tell them nothing new. A different product that newly hit its limit still counts.

An account gets one signal per run. When more than one fires, the order is limit hit, then visits, then limit set, then spike. The scout records at most 60 accounts per run, highest ARR first.

## What the customer gets

The customer gets a short plain-text check-in from a named teammate, sent by <PrivateLink url="https://us.posthog.com/project/2/workflows/01a158f0-d5c4-0000-f2bb-2373069d6ba1/workflow">`Onboarding:: Scaled CS intervention`</PrivateLink>. It offers a booking link or a reply to the email.

- **Who it goes to:** the first address in the account's **Admin emails**, with the other admins in cc. <TeamMember name="Magda Olszewska" showOnlyFirstName /> gets a blind copy.
- **Who it comes from:** the sender rotates between <TeamMember name="Magda Olszewska" showOnlyFirstName />, <TeamMember name="Daniel Danilov" showOnlyFirstName />, <TeamMember name="Mark Goings" showOnlyFirstName />, and <TeamMember name="Jordan Terry" showOnlyFirstName />. It comes from that person's own address.

## How often

- One email per account per signal every 30 days. An account can still get a different signal's email inside those 30 days.
- Visits, limit set, and spike only go out when the account's last onboarding email was more than 7 days ago. Intervention emails count as onboarding emails here, and so does an email one of us sent from our own inbox. So none of these three goes out within a week of another email from us.
- Limit hit only needs the last onboarding email to be on an earlier day, because the customer is losing data.
- An account we've never emailed passes both rules.

## What skips an account

The workflow reads the account again right before sending and sends nothing when the account:

- now has a CSM, TAM, Growth TAM, or Account executive,
- is at or below $20,000 ARR, or has a next bill of $1,000 or less,
- has **Onboarding opted out** set,
- has no admin emails,
- was handed to sales in the last 28 days (**Onboarding sales handoff at**),
- is at `1. New Account` or `2. Onboarding Initiated`,
- has an onboarding call booked (**Onboarding call booked**),
- was emailed too recently (see above).

For a limit hit it also checks **Billing Limits Hit**, and sends nothing if the limit is no longer cutting off data, for example because the customer raised it after the scout ran.

The scout runs the same checks before it records an account, so an account the workflow would skip doesn't use up its 30 days for that signal. The Startup or YC plan rule is only checked by the scout.

A referral tag on its own doesn't skip an account. What skips it is the handoff date, which is stamped when the tag moves the account to `Sales Handoff`.

## What happens to the account

After the email goes out, the workflow:

1. Stamps **Onboarding last email at**, which is what the 7-day and 1-day rules read.
2. Sets **Onboarding Pipeline** to `Onboarding Intervention`, whatever stage the account was at.

`Onboarding:: Stage reactor` sees the stage change, adds the `onboarding intervention` tag on top of the account's other tags (a completed account keeps `onboarding completed`), and stamps **Onboarding intervention at** the first time.

Nobody becomes the account's Onboarding specialist. The stage and the tag already show that the account got an email from us, and the account doesn't enter the onboarding email sequence.

## Negative survey answers

The second path has no automated email. The `Onboarding:: Survey responses` scout runs every weekday and reads the last 14 days of answers to our in-app product surveys (NPS, satisfaction, and feedback surveys). An answer needs a person when it has a low score (1 or 2 out of 5, 0 to 6 out of 10), when the text reports a bug, a blocker, a missing feature they need, confusion about cost, a plan to leave, or a strong negative feeling, or when they ask for contact.

This path covers the same accounts as the billing signals, except that it doesn't check for a Growth TAM. For each answer that needs a person:

1. The scout writes a summary and a draft reply.
2. The <PrivateLink url="https://us.posthog.com/project/2/workflows/01a2408a-b596-0000-b85c-94aab7624992/workflow">survey pings workflow</PrivateLink> reads the account again and posts a ping to `#team-scaled-customer-success`: what they said, who they are, what they were doing before they answered, why it matters, and a link to the account. The draft reply goes in the ping's thread.
3. Whoever sees the ping first reaches out to the customer and adds a ✅ to the ping. Edit the draft before you send it, and confirm anything marked `[check: ...]`. If the ping says the product team is already in touch, read that thread first.
4. Email the respondent after the ping is posted. On its next weekday run, the scout sees your email in the email sync, and the <PrivateLink url="https://us.posthog.com/project/2/workflows/01a24132-3dd2-0000-aa31-72954a1f3d3b/workflow">survey ping contact workflow</PrivateLink> sets the account to `Onboarding Intervention`, and Stage reactor adds the tag and the date as above. If the account has a CSM, TAM, or Account executive by then, the stage stays as it is.

A few things to know:

- The ping doesn't check opt-out, booked calls, or how recently the account was emailed. It only informs us, and we decide whether to reach out. When the account has **Onboarding opted out** set, the ping says so.
- The ping itself never changes the stage. `Onboarding Intervention` means we contacted the customer.
- Each response is posted once. A new response from the same account is posted again, with the earlier one for context.
- When the response has no email on it, the ping lists the account's most active admins instead, and the draft doesn't reveal anything about the answer, because the person reading it may not be the one who answered.
- If the ping can't be posted, or the stage can't be set, <TeamMember name="Magda Olszewska" showOnlyFirstName /> gets a task in Customer Analytics instead.

For an account in onboarding (stage 1 or 2) there is no Slack ping. `Onboarding:: Survey response tasks` creates a "Negative survey response" task for the Onboarding specialist, or for <TeamMember name="Magda Olszewska" showOnlyFirstName /> when there is none.

## What you do

**When a customer replies or books a call.** The email came from your address, so the reply comes to your inbox. On a call, an intervention account gets the same level of service as an onboarding account, and if there's a reason for a second call, we do it. The account won't get more emails from us unless it shows another signal while it still has no owner.

**When the account should go to sales.** Follow [Sales handover](/handbook/scaled-customer-success/sales-handover#lead-creation) and add the `ae referral` or `am referral` tag. Stage reactor moves an account at `Onboarding Intervention` to `Sales Handoff`. The first time an account is handed off, it also stamps the handoff date, which pauses intervention emails for 28 days. A second handoff keeps the old date, so it doesn't pause them. A handoff from `Onboarding Intervention` doesn't add the `onboarding completed` tag or a completion date, and an account that already had them keeps them.

**When you get a "Sales disqualified this referral" task.** 28 days after a handoff, Stage reactor reads the account again. It creates this task, due in 7 days, when sales disqualified the lead since the handoff and the account is still at `Sales Handoff` or `Onboarding Intervention` with no CSM, TAM, or Account executive. It goes to whoever was the Onboarding specialist at handoff. Intervention accounts have none, so theirs go to <TeamMember name="Magda Olszewska" showOnlyFirstName />. The task asks you to check whether the account should come back to us, because nothing else will pick it up.

**When you get a "Consider referring to sales" task.** `Onboarding:: Consider referring to Sales` runs every Wednesday and includes accounts at `Onboarding Intervention`. Intervention accounts have no Onboarding specialist, so their tasks go to <TeamMember name="Magda Olszewska" showOnlyFirstName />, at most once per account. Check whether the account qualifies for a handoff, the same way as for an onboarding account.

## Where to see it

- The <PrivateLink url="https://us.posthog.com/project/2/dashboard/2401112">Scaled CS v1 · 3. Signals program dashboard</PrivateLink> shows emails per week by signal, replies, bookings, calls, handoffs to sales, and what the scout flagged and the workflow skipped.
- In Customer Analytics, filter accounts by **Onboarding Pipeline** = `Onboarding Intervention`, or by the `onboarding intervention` tag.
- Links in the emails carry `utm_source=onboarding`, `utm_medium=email`, and a campaign per signal: `onb_billing_visits`, `onb_billing_spike`, `onb_billing_limit`, and `onb_billing_limit_hit`. The booking link in a survey draft reply carries `onb_survey_response`.

## Changing it

The audience rules live in four places: the two scouts (`Onboarding:: Scaled CS signals` and `Onboarding:: Survey responses`), `Onboarding:: Scaled CS intervention`, and the survey pings workflow. Change them together, or a scout and its workflow will disagree about who qualifies.
