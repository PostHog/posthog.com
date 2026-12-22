---
title: Workflows
sidebar: Handbook
showTitle: true
---

All of the team's automation lives in <PrivateLink url="https://us.posthog.com/project/2/workflows">Workflows</PrivateLink> in PostHog's own project. Every live workflow's name starts with `Onboarding::` (the team's old name), except the two that create sales leads. Anything prefixed `zz_` is a test, a one-off, or archived, so you can ignore it.

When an account changes stage, gets a tag, gets an email, or gets a task and you didn't do it, one of the workflows below did.

Times are in UTC. Enter queue, Close out finished sequences, and Automated Payment Failed are scheduled in Israel time, so they run an hour earlier in UTC while Israel is on summer time.

## Moving accounts through the pipeline

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a05810-fb1c-0000-5c4d-7ae187210c4d/workflow">Enter queue</PrivateLink>**: Every day at 15:26. Moves accounts whose **Onboarding Eligibility** is `Eligible`, and that have no stage or sit at `Not Eligible`, to `1. New Account` and adds the `onboarding lead` tag. It reads the account again before writing, so it never overwrites any other stage. No email.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a17903-2ec2-0000-f95f-2ef7d60e410a/workflow">Leave queue when not eligible</PrivateLink>**: Every day at 14:30. Moves a `1. New Account` account to the `Not Eligible` stage once its **Onboarding Eligibility** has read `Not eligible` for 14 days or more, it was never emailed, and it has no Onboarding specialist. An account we emailed or claimed stays at its stage, and Enter queue brings a parked one back when it's `Eligible` again. No email.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9ee-f490-0000-4f72-e7640fd225e1/workflow">Stage reactor</PrivateLink>**: Runs on every stage change, on any new tag containing `referral`, and when the account's last onboarding sender changes. It keeps the [tags](#tags), stage dates, and Onboarding specialist in step with the stage, moves a referral-tagged account to `Sales Handoff`, and makes the first teammate to email an unassigned stage 1 or 2 account its Onboarding specialist. 28 days after a handoff, if sales disqualified the account, it creates a "Sales disqualified this referral" task for the specialist the account had at handoff, or Magda when there was none. No email.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a12061-1ad1-0000-2b7e-9f88bc570da1/workflow">Set &quot;Onboarding Initiated&quot; when contacted by OS</PrivateLink>**: Runs when **OS Last Messaged** changes, which is when an email from your own inbox syncs to the account. Moves the account from `1. New Account` to `2. Onboarding Initiated`. It skips an account where **Stripe delinquent** is true, because that email is most likely about the failed payment. No email.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c97d-358a-0000-6ee6-d8b989c088a3/workflow">Close out finished sequences</PrivateLink>**: Every day at 13:20. Moves an account from `2. Onboarding Initiated` to `3. Onboarding Completed` once it's 60 days or more past the start of its sequence and hasn't had an onboarding email in 14 days. It doesn't check anything else, including tags. No email.

## Emailing customers

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9f0-60a6-0000-af22-9cd658e27d6c/workflow">Email sequence</PrivateLink>**: Starts when the stage changes to `1. New Account` or `2. Onboarding Initiated`. Sends up to four onboarding emails over 49 days (first outreach, second outreach, last chance, and graduation), with a PostHog AI audit notebook of the account linked in the first two when it's ready in time, and moves the account to stage 2 and then to `3. Onboarding Completed`. Every email skips an account that has a CSM, AE, TAM, or Growth TAM, a tag containing `referral`, **Onboarding opted out** set to Yes, or nobody to email. A booked call stops only the last chance and graduation emails. See [Email sequence](/handbook/scaled-customer-success/email-sequence) for when to write the first email yourself and when the workflow takes over.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a07bfe-b0f8-0000-7687-9575eeec3b0f/workflow">Automated Payment Failed</PrivateLink>**: Every day at 08:00. Emails the admins of a stage 1 or 2 account whose **Stripe delinquent** is true, at most once every 30 days. It skips an account with a CSM, AE, TAM, or Growth TAM, a tag containing `referral`, or no admin emails, and it ignores **Onboarding opted out** on purpose. See [Failed payments](/handbook/scaled-customer-success/operations-and-processes#failed-payments).
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a158f0-d5c4-0000-f2bb-2373069d6ba1/workflow">Scaled CS intervention</PrivateLink>**: Runs when the `Onboarding:: Scaled CS signals` scout records one of four billing signals on an account: more visits to the billing page, a billing spike, a billing limit set, or a billing limit hit. Emails the admins of an account above $20k ARR with a next bill above $1,000 and no CSM, AE, TAM, or Growth relationship, then sets its stage to `Onboarding Intervention`. It skips an account that opted out, has no admin emails, has a call booked, is at stage 1 or 2, was handed to sales in the last 28 days, or got an onboarding email in the last 7 days (1 day for a limit hit). One email per account per signal every 30 days. It doesn't assign an Onboarding specialist.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/019ae005-7196-0000-2099-ab41737ab9f6/workflow">User orders an onboarding consultation from the merch store</PrivateLink>**: Runs when someone buys an onboarding consultation in the merch store. Sets the buyer's account to `Purchased Onboarding Call`, emails the buyer the booking link, and tells the team in `#team-scaled-customer-success` and by email. When it can't match the buyer to an account, it posts in the channel so someone sets the stage manually.

## Tasks and reminders for the team

None of these email a customer. Unless an entry says otherwise, a task goes to the account's Onboarding specialist, or to Magda when it has none.

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0859c-b295-0000-9509-e7e282dc9f20/workflow">Check in after the meeting</PrivateLink>**: Runs when **Last meeting at** changes, then waits until 14 days after the meeting and creates a "Check in after the meeting" task. Several meetings within 14 days give one task. It skips an account that's finished (`3. Onboarding Completed`, `Sales Handoff`, or `Purchased Onboarding Call`), has a CSM, AE, TAM, or Growth TAM, has a tag containing `referral`, or opted out.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a11b55-55c2-0000-ecfc-d8c471e18ffb/workflow">Automated 'check-in' status removal</PrivateLink>**: Runs when **OS Last Messaged** changes. On a stage 2 account with the `Check-in` status, an AI step reads the synced emails and clears the status if one of us emailed the account after it was set. Emails from before that don't count, and neither do the sequence's own emails. It creates no task.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a11165-4311-0000-eec5-642052e6944c/workflow">Consider referring to Sales</PrivateLink>**: Every Wednesday at 09:00. Creates a "Consider referring to sales" task for an account at stage 1, 2, or 3, `Onboarding Intervention`, or `Purchased Onboarding Call` with a last invoice of $500 or more, forecasted MRR of $1,000 or more, no failed payment, no recent sales disqualification, and no CSM, AE, TAM, Growth TAM, or temporary owner. An account gets at most one of these tasks every 3 years.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a23b66-e43a-0000-bb66-14538c3976d2/workflow">Survey response tasks</PrivateLink>**: Runs when the `Onboarding:: Survey responses` scout records a negative survey response from a stage 1 or 2 account. Creates a "Negative survey response" task with the scout's summary and due date. It skips an account that now has a CSM, AE, TAM, or Growth TAM, or that left stage 1 or 2.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0ab7a-3d0a-0000-f90b-fa73ccc51695/workflow">Create customer tasks from scout reports</PrivateLink>**: Runs when the onboarding research scout files a report on an account. Creates a "Review onboarding brief" task that links the account and the report, assigned to whoever the scout names. One task per report.

## Survey pings

These two handle negative survey responses from accounts outside the onboarding program. Their names in the workflow list start with `Onboarding:: Scaled CS intervention`. Neither emails a customer.

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a2408a-b596-0000-b85c-94aab7624992/workflow">Survey pings</PrivateLink>**: Runs when the `Onboarding:: Survey responses` scout records a negative survey response from an account above $20k ARR with a next bill above $1,000, no CSM, AE, TAM, or Growth TAM, and not at stage 1 or 2. Posts a summary of the response to `#team-scaled-customer-success`, with the scout's draft reply in the thread. It doesn't change the stage. When it can't read the account or the post fails, it creates a task for Magda with the summary and the draft.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a24132-3dd2-0000-aa31-72954a1f3d3b/workflow">Survey ping contact</PrivateLink>**: Runs when the scout records that Magda, Daniel, Mark, or Jordan emailed the respondent after a ping. Sets the stage to `Onboarding Intervention`, unless the account is already there or now has a CSM, AE, TAM, or Growth TAM. When it can't set the stage, it creates a task for Magda to set it manually. The four addresses are listed in the workflow's trigger, so add a new teammate there.

## Notes and monitoring

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a1165b-7003-0000-42c5-4e13f3d663dc/workflow">Gong call summaries to account notes</PrivateLink>**: Every hour. An AI step writes a summary note on the account for each Gong call that started in the last 12 hours and has a transcript, on accounts with any **Onboarding Pipeline** value and no CSM, AE, or TAM. Each call gets one note, and it never goes back for older calls. No email.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a162bb-966b-0000-2224-b7f2d51da219/workflow">Consultation workflow failure monitor</PrivateLink>**: Every Friday at 14:00. Posts new failed runs of the merch store workflow from the last 30 days to `#team-scaled-customer-success`, so someone can set the purchase up manually. No email.

## Sales referral leads

Use only `ae referral` for a [sales handover](/handbook/scaled-customer-success/sales-handover#lead-creation). Both workflows are live, but the team isn't using the AM route. Neither emails the customer.

- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9c6-00fa-0000-bba6-29eaf141481d/workflow">Create AE referral lead in SFDC</PrivateLink>**: Runs when the `ae referral` tag is added to an account. Sends the account to the lead gateway as an onboarding referral for the AE team, and the gateway creates the lead in Salesforce.
- **<PrivateLink url="https://us.posthog.com/project/2/workflows/01a0c9c2-d8fd-0000-ba47-4ffc27601682/workflow">Create AM referral lead in SFDC</PrivateLink>**: Runs on `am referral` and routes the lead to the TAM team.

## Scouts that feed the workflows

A [scout](/docs/self-driving/scouts) is an agent that runs on a schedule. Each of ours records what it found, and a workflow acts on the record.

- <PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-scaled-cs-signals">`Onboarding:: Scaled CS signals`</PrivateLink> runs daily. It records at most one billing signal per account per run. Each record starts Scaled CS intervention.
- <PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-survey-response-tasks">`Onboarding:: Survey responses`</PrivateLink> runs every weekday. Negative responses at stages 1 and 2 go to Survey response tasks. Outside onboarding, qualifying responses go to Survey pings. When we email a respondent after a ping, the scout triggers Survey ping contact.
- The onboarding research scout (`signals-scout-customer-analytics-onboarding-research`): Runs every hour. Writes a brief on each account that newly reads `Eligible`, which Create customer tasks from scout reports turns into a task.

## Tags

Stage reactor keeps these in step with the stage, so you rarely add or remove them manually:

- `onboarding lead`: Added at `1. New Account` and `2. Onboarding Initiated`. Removed when the account moves to `3. Onboarding Completed`, `Sales Handoff`, or `Not Eligible`, or when its stage is cleared. It stays on an account that moves to `Onboarding Intervention` or `Purchased Onboarding Call`.
- `onboarding completed`: Added at `3. Onboarding Completed` and `Sales Handoff`, so other teams can see that onboarding is complete. An account handed off from `Onboarding Intervention` or `Purchased Onboarding Call` was never in the program, so it doesn't get the tag.
- `onboarding intervention`: Added on top of the account's other tags when it reaches `Onboarding Intervention`.

Any tag containing `referral` (like `ae referral`) stops the email sequence and the failed payment email. On an account at stage 1, 2, or 3, `Onboarding Intervention`, or `Purchased Onboarding Call`, it also moves the account to `Sales Handoff`. See [Sales handover](/handbook/scaled-customer-success/sales-handover#lead-creation).

## Working with the workflows

- **Never disable or archive `Onboarding:: Email sequence`.** Accounts wait inside it for weeks, and turning it off cancels the run of any account whose wait ends meanwhile. [Stopping or changing it](/handbook/scaled-customer-success/email-sequence#stopping-or-changing-it) explains why, and how to stop emails for one account instead.
- **Edit a live workflow in place.** Save your changes as a draft and publish when you're ready. Accounts already waiting in it pick up the new version at their next step, and the **History** tab lets you roll back ([editing a live automation](/docs/workflows/automations/editing-live)).
- **To find out why a run did what it did**, open the workflow's **Invocations** tab and then the run, which shows each step it took and its logs ([follow every run](/docs/workflows/automations/debug#follow-every-run)). To look across workflows, query the <PrivateLink url="https://us.posthog.com/project/2/sql?open_view=01a1873b-e69a-0000-1e5e-375a834fe5d5">`onboarding_workflow_runs`</PrivateLink> view. It has one row per run for about the last 90 days, with the account, the state, the exit it took and why, the emails it sent, and every step in order. Enter queue, Leave queue when not eligible, Close out finished sequences, Automated Payment Failed, and Consider referring to Sales aren't in it, and neither are the two sales referral workflows.
- **Most failures are silent.** Check in after the meeting and the two survey ping workflows create a task for Magda when they can't read or update the account. The merch store workflow and its failure monitor post in `#team-scaled-customer-success`. Anything else only shows as **Failed** on the workflow's **Invocations** tab, and with `state = 'failed'` in `onboarding_workflow_runs`.
