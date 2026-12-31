---
title: Email sequence
sidebar: Handbook
showTitle: true
---

We send up to four automated emails per account. Onboarding starts at $500 in forecasted MRR. Below $600, the sequence handles the first two emails. At $600 or more, write to the customer yourself. If nobody reaches out, the sequence can still send the first email when the forecast is below $1,000.

<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9f0-60a6-0000-af22-9cd658e27d6c/workflow">`Onboarding:: Email sequence`</PrivateLink> sends the emails, sets **Onboarding Pipeline** to `2. Onboarding Initiated` after an automated first email, and can mark onboarding complete on day 49. <PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9ee-f490-0000-4f72-e7640fd225e1/workflow">`Onboarding:: Stage reactor`</PrivateLink> updates the tags and dates when the stage changes, assigns the first sender as Onboarding specialist if there's none, and moves referrals to `Sales Handoff`.

To check why an email didn't go out, start with the [skip rules](#what-makes-an-email-skip) and [definitions](#definitions). If you're already talking to the customer, see [how to stop automation](#how-to-stop-automation).

## The journey at a glance

Start at `1. New Account`. Count the days below from when the account reaches `2. Onboarding Initiated`, whether the first email was automated or [you sent it yourself](#when-you-email-the-account-yourself).

| When | What happens |
| -------- | -------- |
| First outreach, $500 to under $600 | The sequence sends the billing and setup email after about 30 minutes |
| First outreach, $600 to under $1,000 | Email the customer yourself. If the team hasn't reached out by 7 days before the next bill (30 days at most), the sequence prepares the first email |
| First outreach, $1,000 and up | Email the customer yourself. There's no automated first email |
| Day 14 | The sequence sets **Check-in status** on both routes. It sends the second email only at $500 to under $600. At $600 and up, follow up yourself |
| Day 28 | Last chance: a nudge to book a call, plus PostHog AI |
| Day 49 | Graduation, only for accounts that had a call with us or replied. Most other accounts move to `3. Onboarding Completed` with no email |
| Day 60 | `Onboarding:: Close out finished sequences` moves anything still at stage 2, with no email from the team in 14 days, to `3. Onboarding Completed` |

At days 14, 28, and 49 the sequence reads the account again. If it's no longer at `2. Onboarding Initiated`, the run ends and nothing else goes out.

## The four emails

Every email skips an account that has an owner, has a referral tag, is opted out, or has nobody to email. Each email below lists what it needs on top of that.

### First outreach

For an `Eligible` account at `1. New Account`, check **Forecasted MRR** before you write.

- **At least $500 but less than $600.** The sequence starts the [audit notebook](#the-posthog-ai-audit-notebooks) right away.
- **At least $600 but less than $1,000.** Send the first email from your own inbox. If nobody on the team has emailed the account, the sequence starts the audit 7 days before the next bill or 30 days after entry, whichever comes first.
- **$1,000 or more.** Send the first email yourself. There's no automated fallback.

Before any automated first email, the sequence waits 30 minutes for the audit. It checks the rules again and skips the email if [yours has synced](#when-you-email-the-account-yourself) by then.

- **What it says:** who we are, the projected bill and its date, a link to book a call, and an audit of their cost and setup.
- **Afterward:** the account moves to `2. Onboarding Initiated`, and the 14-day wait starts.
- **If it's skipped:** the sequence queues the first email only once. It won't try again if the account gets an owner, opts out, or stops being Eligible during the wait.

An email from someone else at PostHog doesn't block the first outreach. Only an email from our team does.

### Second outreach

On day 14 the sequence sets **Check-in status** for every account still at stage 2. Use the current forecast to decide who follows up, even if the first email was automated.

- **At least $500 but less than $600.** The sequence can send the second email if we've emailed the account at least once and our last email was at least 7 days ago. It waits 30 minutes for the notebook and checks the rules again.
- **$600 or more.** Follow up from your own inbox. There's no fallback for this email.

The automated email shows what else the customer could learn from their data, with an adoption audit and a link to book a call. Whether it goes out or not, the sequence waits for day 28.

**Check-in status** reminds you to go back to the account. It clears once an email from your own inbox syncs.

### Last chance

- **Who gets it:** an account still at stage 2 on day 28 that we last emailed at least 7 days ago. Skip it if there's a booked call, a canceled Stripe subscription, or a previous sales handoff.
- **What it says:** the 8 weeks are nearly over, book a session now, and here's PostHog AI, MCP, and the Slack app for everyday questions.
- **Afterward, sent or skipped:** the run waits for day 49.

### Graduation

On day 49 an account still at stage 2 goes one of three ways:

| The account | What happens |
| -------- | -------- |
| Is engaged, has no booked call, and last got an email from the team at least 7 days ago | Graduation email, then `3. Onboarding Completed` |
| Doesn't qualify for the graduation email, and has no booked call, no referral tag, and no email from the team in the last 7 days | `3. Onboarding Completed` with no email |
| Has a booked call, a referral tag, or an email from the team in the last 7 days | Stays at stage 2. The day 60 close-out or a person finishes it |

The graduation email says they've completed the program, points to support and PostHog AI, and asks for feedback in a short survey.

## When you email the account yourself

An email from your own inbox changes what the sequence does:

- **At `1. New Account`:** <PrivateLink url="https://us.posthog.com/project/2/workflows/01a12061-1ad1-0000-2b7e-9f88bc570da1/workflow">`Onboarding:: Set "Onboarding Initiated" when contacted by OS`</PrivateLink> moves the account to `2. Onboarding Initiated`. The sequence starts at the 14-day wait and never sends the first outreach. The one exception is an account where **Stripe delinquent** is true, which stays at stage 1, because that email is most likely about the failed payment.
- **At `2. Onboarding Initiated`:** the second outreach, last chance, and graduation skip the account for the next 7 days. On day 49, an email from you in the last 7 days keeps the account at stage 2.
- **With Check-in status set:** the status clears.

Your email has to sync before any of this happens. It usually takes about half an hour from sending to the account showing it, and now and then much longer. If an automated email is due sooner than that, [stop it](#how-to-stop-automation) another way.

## Stopping or changing it

### How to stop automation

If you're actively talking to a customer and don't want the next automated email to go out:

- Email them from your own inbox. [What that changes](#when-you-email-the-account-yourself) is above, including the wait for the email to sync.
- Move the account to `3. Onboarding Completed` or `Sales Handoff`. The run ends at its next check (day 14, 28, or 49), so nothing else goes out unless the account is back at stage 2 by then.
- If the customer asks us to stop emailing them, opt the account out. See [how to remove an account or a specific email](#how-to-remove-an-account-or-a-specific-email).

A booked call only holds last chance and graduation. The first and second outreach still go out.

Never disable or archive `Onboarding:: Email sequence`. Turning it off doesn't stop the accounts waiting in it right away, but any account whose wait ends while it's off has its run canceled, so it never gets the rest of the sequence. If it does get turned off, turn it back on straight away: runs that haven't woken up yet carry on as normal ([how disabling works](/docs/workflows/automations/editing-live#turn-it-off)). To change it, [edit it in place](/docs/workflows/automations/editing-live).

### How to remove an account or a specific email

To remove the whole account, set **Onboarding opted out** to Yes. Every email in the sequence skips it. The [failed payment email](/handbook/scaled-customer-success/operations-and-processes#failed-payments) still goes, because it's about billing. To opt it back in, clear the property. Setting it to No works too, because the workflows only skip on Yes. Don't use **Onboarding opted out** for one person, because it stops emails to the whole account.

To remove one person and keep emailing the rest of the account, [add their address to the suppression list](/docs/workflows/email/suppression) in <PrivateLink url="https://us.posthog.com/project/2/workflows/suppression">Workflows > Suppression</PrivateLink>. **Admins + power users by activity** leaves out anything on that list, so the person drops out after the next sync, and no workflow in project 2 emails them again. If an auto-reply says they left the company, they're most likely still an admin of the customer's organization, so the cleanest fix is for the customer to remove them.

## The PostHog AI audit notebooks

Only the automated first and second emails use these notebooks. Sending from your own inbox doesn't start an audit. The sequence asks PostHog AI to write the audit in the customer's own project and links to the finished notebook if it's ready in time.

1. The sequence replaces any earlier notebook link on the account with a "pending" placeholder.
2. It starts the audit in the account's region, EU or US. The first outreach runs the `onboarding-setup-audit` skill, about cost and setup. The second outreach runs `onboarding-value-audit`, about getting more out of PostHog.
3. When the audit finishes, the sequence saves the link in **Onboarding audit notebook 1** or **Onboarding audit notebook 2**.
4. Meanwhile the run waits 30 minutes, reads the account again, and rechecks every rule for that email.
5. If the link is there after the 30 minutes, the notebook version of the email goes out. If it isn't, because the audit failed, never started, or is still running, the prompt-link version goes out: the same email with a link that opens PostHog AI with the audit prompt filled in, for the customer to run.

A notebook that finishes late is still saved on the account, but the email has already gone.

## Who receives the emails

<details>
<summary>To, cc, bcc, and from</summary>

- **To:** the first address in **Admins + power users by activity**. That's the account's admins, most active in the app over the last 30 days first, then up to five of its most active users who aren't admins.
- **Cc:** everyone else on that list.
- **Bcc:** Magda, on every send.
- **From:** one of four teammates' addresses (Magda, Daniel, Mark, or Jordan). Two emails in the same run can come from different people.

If the account has no Onboarding specialist, the teammate in From becomes it, the same as when they email the account from their own inbox.

</details>

## What makes an email skip

<details>
<summary>Every skip rule, by email</summary>

| Rule | First outreach | Second outreach | Last chance | Graduation |
| -------- | -------- | -------- | -------- | -------- |
| Has a CSM, AE, TAM, or Growth TAM | Skips | Skips | Skips | Skips |
| Has a tag containing `referral` | Skips | Skips | Skips | Skips |
| **Onboarding opted out** is Yes | Skips | Skips | Skips | Skips |
| Nobody to email | Skips | Skips | Skips | Skips |
| Isn't Eligible | Skips | Not checked | Not checked | Not checked |
| The team emailed it before | Skips if ever | Skips if in the last 7 days, or never | Skips if in the last 7 days, or never | Skips if in the last 7 days, or never |
| Forecasted MRR | $500 to under $1,000 | $500 to under $600 | Any | Any |
| Has a booked call | Still sends | Still sends | Skips | Skips |
| Was ever handed to sales | Not checked | Not checked | Skips | Not checked |
| Stripe subscription is canceled | Skips (not Eligible) | Not checked | Skips | Not checked |
| Never had a call or replied | Not checked | Not checked | Not checked | Skips |

The second outreach, last chance, and graduation only go to an account the team has emailed at least once (the first outreach counts). An account that someone moved to stage 2 manually, with no email, gets none of them and completes on day 49 with no email.

</details>

## Definitions

<details>
<summary>Eligible, owner, booked call, and the other terms</summary>

| Term | What it means |
| -------- | -------- |
| Eligible | **Onboarding Eligibility** reads `Eligible`. [Operations and processes](/handbook/scaled-customer-success/operations-and-processes#customer-analytics-view) lists what that takes, including at least $500 in forecasted MRR. Once the account reaches stage 2 it reads `In progress`. |
| Forecasted MRR | The billing forecast of this month's bill in dollars, in the **Forecasted MRR** property. The first outreach shows it to the customer. |
| Owner | A CSM, Account executive, TAM, or Growth TAM relationship on the account. An Onboarding specialist isn't an owner. |
| Referral tag | Any tag with `referral` in it, like `ae referral`. `Onboarding:: Stage reactor` also moves these accounts to `Sales Handoff`. |
| Opted out | **Onboarding opted out** is set to Yes. |
| Someone to email | **Admins + power users by activity** isn't empty. The list only holds current members, and it leaves out bots and anything on the Workflows suppression list. |
| The team emailed the account | Someone on our team sent the account an email from their own inbox, or the sequence sent one. `Onboarding - Days since last onboarding email` counts the days since the later of the two, and it's empty when neither ever happened. Failed-payment emails don't count. |
| Booked call | **Onboarding call booked** reads 1. It fills itself in while a call with one of us, not canceled, is still ahead on a synced calendar. Only calls on a teammate's connected Google Calendar count. |
| Engaged | **Onboarding engagement** includes `call_held` (a call with one of us that took place and wasn't canceled) or `email_reply` (the customer replied in a thread after one of us wrote, sequence emails included). |
| Handed to sales | **Onboarding sales handoff at** has a date. `Onboarding:: Stage reactor` writes it the first time the account reaches `Sales Handoff`, and it stays after that. |
| Check-in status | The **Check-in status** property, which the sequence sets on day 14. `Onboarding:: Automated 'check-in' status removal` clears it once a specialist emails the account after that. Sequence emails don't clear it. |

</details>

## Re-entry

<details>
<summary>When an account can start the sequence again</summary>

An account starts a run once per stage every 60 days: once for reaching `1. New Account` and once for reaching `2. Onboarding Initiated`. Moving an account out of stage 2 and back within 60 days doesn't restart the 14-day wait. If its original run is still waiting, that run carries on.

The first outreach is stricter. The sequence marks the account in **Onboarding first outreach queued** before any wait, and it never sends the first outreach to a marked account. The mark is cleared only when `Onboarding:: Leave queue when not eligible` parks a never-emailed stage 1 account at `Not Eligible`, after 14 days of not being Eligible. If the account qualifies again, `Onboarding:: Enter queue` brings it back to stage 1, but it only gets the first outreach if 60 days have passed since it last entered stage 1. Inside that window it waits for a person.

</details>

## Link tracking

<details>
<summary>UTM parameters and where the click numbers live</summary>

Every link in the sequence carries UTM parameters, so we can measure what customers click, not only the calls they book. The scheme is `utm_source=onboarding`, `utm_medium=email`, `utm_campaign=onb_e1` through `onb_e4` (one value per email), and `utm_content` naming the link:

| Email | Tracked links (`utm_content`) |
| -------- | -------- |
| First outreach, notebook version | `calendly`, and the notebook link as `Send first outreach (notebook)` |
| First outreach, prompt-link version | `billing`, `calendly`, `audit_prompt` |
| Second outreach, notebook version | `calendly`, and the notebook link as `Send second outreach (notebook)` |
| Second outreach, prompt-link version | `calendly`, `audit_prompt` |
| Last chance | `calendly`, `ai_assistant`, `mcp`, `slack_app`, `video`, `prompts`, `use_cases` |
| Graduation | `support`, `survey` |

The notebook link is different for every account, so it carries no `utm_content` of its own. Workflows [fills in the email step's name](/docs/workflows/email/link-tracking#utm-tags) instead.

Where the numbers live:

- The main view is the **Onboarding email link tracking** dashboard (<PrivateLink url="https://us.posthog.com/project/2/dashboard/1946614">link</PrivateLink>). Its top section covers this sequence: total clickers, clickers per email, and clicks by link.
- Those click tiles read Workflows' own click event, so every click counts, including a logged-out click that bounces to the sign-in page and clicks on Calendly or YouTube, which never load a page we track.
- The landings tile counts people who reached a PostHog page with the tags still in the URL. It's lower than the clickers tile, because clicks to Calendly or YouTube, and logged-out clicks that stop at sign-in, never show up as landings.
- Calendly stores the UTMs on each booking, so filter the Calendly Meetings page by `utm_campaign` to attribute booked calls to emails.

We don't paste the tracked URLs here, so stray clicks from this page don't pollute the data.

</details>

## Where the email text lives

What a customer receives is the copy inside each email step of the <PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9f0-60a6-0000-af22-9cd658e27d6c/workflow">workflow</PrivateLink>: six steps, because the first and second outreach each have a notebook version and a prompt-link version. The full audit prompts and tracked URLs are in those steps too.

The Workflows <PrivateLink url="https://us.posthog.com/project/2/workflows/library">library</PrivateLink> holds a template for each of the six: `Onboarding: first outreach` and `Onboarding: second outreach`, each with a second one ending "(for automated notebooks)", `Onboarding: last chance outreach`, and `Onboarding: graduation (engaged customers only)`. A step keeps [its own copy](/docs/workflows/email/library#use-a-template), so editing a library template doesn't change what the sequence sends.

## Why a run did what it did

The `onboarding_workflow_runs` view in the <PrivateLink url="https://us.posthog.com/project/2/sql">SQL editor</PrivateLink> has one row per run, going back about 90 days. Each row has the account, the run's state (`waiting`, `completed`, `failed`, `overdue`, or `running`), the exit it took and why, the emails it sent, any send that was skipped or bounced, every step in order, and the last account values it read.

```sql
SELECT started_at, state, exit_name, exit_reason, emails_sent, email_problems, path
FROM onboarding_workflow_runs
WHERE workflow_name = 'Onboarding:: Email sequence'
    AND account_name ILIKE '%account name%'
ORDER BY started_at DESC
```

| Exit | What it means |
| -------- | -------- |
| `Not sending email 1` | The account failed a first outreach rule at entry, or it's $1,000 and up |
| `Changed during the wait` | It passed at entry, then failed a rule after the renewal or notebook wait |
| `Left the sequence` | It was no longer at stage 2 on day 14, 28, or 49 |
| `Graduated` | Graduation sent, moved to `3. Onboarding Completed` |
| `Completed without graduation` | Moved to `3. Onboarding Completed` on day 49 with no email |
| `Left open at day 49` | A booked call, a referral tag, or a recent team email kept it at stage 2 |
| `Not an enrolment` | The stage change was the sequence's own move to stage 2, or the stage had already changed again |
| `Saved` | A finished notebook's link was written to the account. Each notebook shows up as its own short run. These rows have no account name, so filter on the workflow name and time instead |

A run with no exit and the state `waiting` is parked in one of the waits. Exits that cover several rules don't say which one failed, so compare the row's last values with the rules above. The view also covers the other `Onboarding::` workflows, except the scheduled ones like `Onboarding:: Enter queue` and `Onboarding:: Close out finished sequences`.

You can also open the sequence's Invocations tab and [follow one run step by step](/docs/workflows/automations/debug#follow-every-run).
