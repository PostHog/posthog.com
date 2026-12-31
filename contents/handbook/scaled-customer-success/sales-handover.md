---
title: Sales handover
sidebar: Handbook
showTitle: true
---
### Initial qualification

#### Direct handover - skipping onboarding

If you see that a customer is spending **more than $1,000 monthly**, evaluate whether their usage looks stable and legitimate, and make sure that MRR doesn't come from an unwanted event spike or misconfiguration issue.

If that's the case, you can pass the account to Sales even **without speaking with the customer first**, as long as you’ve confirmed that the high spend is intentional. The goal is to react quickly to healthy, high-spend accounts—but avoid passing through problematic ones.

Before you hand off, also consider month-over-month growth. A flat $1.2k account is a very different lead from a $1k account that doubled organically last month. Growth rate matters to the salesperson deciding whether to prioritise the lead, so call it out. Here is a [useful doc](/handbook/growth/sales/evaluating-growth-potential) on evaluating growth potential.

Be courteous and **leave a note in Customer Analytics** with context on the account before handing off. Include what you spotted in Metabase, any relevant billing patterns, and your read on why the spend is legitimate. The salesperson receiving the lead should be able to pick it up without having to dig.

#### Handover during onboarding - engaged customers

While talking with customers or analyzing the account, do some discovery to understand the reason behind their high spend and assess whether there's potential for stable spend or usage moving forward. If they’re happy continuing with PostHog, you can mention our discounted prepaid plan, which helps them save ~20%. However, if they prefer paying monthly, they are more than welcome to do so!

We typically hand the account over to Sales when a customer is interested in the annual plan, requires additional contractual or legal support, or we notice potential ourselves.

**Make sure to include in Customer Analytics our point of contact**, i.e., the person you've been in touch with, while handing over the account to Sales.

#### Unresponsive customers during onboarding

Historically, there's still a good chance that they'll talk with Sales after passing them on! AEs have been successful in reaching out and securing long-term commitments. **You don't have to wait for the customer to complete the onboarding program - you can pass them earlier on, if they didn't respond to our initial message**, and if you see that the account matches the criteria and the handover makes sense.

If there are any pending config issues that you raised before but the customer didn't respond to, just provide relevant context to the fellow AE/TAM in Customer Analytics - sometimes it might be a good conversation starter!

### Lead creation

When an account looks ready for an annual plan or a conversation with Sales, add only the `ae referral` tag in Customer Analytics. After a few minutes, check Salesforce and look for "Referral from onboarding team" in `#sales-leads`. See [lead routing](/handbook/growth/sales/lead-scoring#lead-routing) for how Sales assigns it.

Leave a note for the AE with what the customer wants and why you're referring them. The lead uses the first address in **Admin emails**, so include your contact's name and email if you've been talking to someone else.

Check the spelling of the tag. Any tag containing `referral` can stop the emails and move the account to `Sales Handoff`, even if a typo prevents Salesforce from getting a lead. Stage reactor records the handoff date and clears the Onboarding specialist.

Two things to know about the stage change:

- It only happens when the account is at `1. New Account`, `2. Onboarding Initiated`, `3. Onboarding Completed`, `Onboarding Intervention`, or `Purchased Onboarding Call`. At any other stage, or with no stage, the stage stays as it is. The referral workflow still runs.
- A handoff from `Onboarding Intervention` or `Purchased Onboarding Call` doesn't add the `onboarding completed` tag. An account that already had it keeps it.

Stage reactor checks the account again 28 days after the handoff. It creates a "Sales disqualified this referral" task, due in 7 days, when all of these are true:

- The account is still at `Sales Handoff`, or the Scaled CS intervention moved it to `Onboarding Intervention` since.
- It has no CSM, AE, TAM, or Growth TAM.
- Sales disqualified it in Salesforce after the handoff, for any reason except a duplicate lead.
- It hasn't opted out, has no call booked, and has admin emails.

The task goes to whoever was the Onboarding specialist at handoff, or to Magda if there was none, so the account doesn't fall between teams.

### Proactively looking out for opportunities

If an account is growing but isn't ready for Sales yet, look for a "Consider referring to sales" task in Customer Analytics. If one already exists, move its due date 1 to 3 months out. Otherwise, create a task to check back after the next invoice.

### Confusion about previous Sales engagement

Some pointers on what to pay attention to in Customer Analytics while checking for prior Sales engagement:

- The **Temporary owner**, **Sales last disqualified at**, and **Sales disqualification reason** properties. A temporary owner means Sales is working the account. A disqualification date means Sales already looked at it, and the reason says how that ended.
- Tags (e.g. `tam candidate`, `csm candidate`, `$20k arr`, `active trial`, `active self-serve trial`, `annual plan`, etc.)
- Slack channel (following the naming convention `#posthog-[company name]`)
- Check out the account's relationships (Account executive, TAM, CSM, Growth) to double-check potential account ownership
- The **Trial status** property
- Active Conversations and Meetings (any trace of a booked call or an ongoing conversation)
- Notes

### What to do when Sales is involved?

If you see a recent conversation or a booked meeting, check with the sales rep before reaching out. Once they confirm they're working with the customer, leave a note in Customer Analytics with the rep's name and what they confirmed.

For an account at `1. New Account` or `2. Onboarding Initiated`, set **Onboarding Pipeline** to `3. Onboarding Completed`. We didn't refer the account, so skip the referral tag and `Sales Handoff`. Stage reactor removes the `onboarding lead` tag, adds `onboarding completed`, clears the Onboarding specialist, and records the completion date if it's empty. Leave the stage and dates in place. Clearing the stage can put the account back in the queue.

Completing onboarding stops the onboarding sequence. If the account stays unassigned, Scaled CS can still reach out when it meets the criteria for a signal.

If it's a duplicate lead, ask Mine to double-check the logic.
