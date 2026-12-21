---
title: Operations and processes
sidebar: Handbook
showTitle: true
---

The <SmallTeam slug="scaled-customer-success">onboarding team</SmallTeam> operates a high volume, high velocity sales pipeline with all pay-as-you-go (or YC) accounts that are forecasted to spend > $500 and are not otherwise engaged by Sales/CSM. As such, Onboarding is a linear flow moving from initial outreach to confirming the product is configured properly, ending with customers who are happy paying multiple bills. We aim to keep engagements to ~8 weeks, or 2 full billing periods, but in practice, there is some spillover depending on responsiveness.

### Principles

Our onboarding program was created to offer necessary help, increase the value our customers get from PostHog, and assist them in achieving their business goals.

The program is guided by a few key principles:

- Help with initial configuration and billing, offer advice on usage.
- Assist customers with any technical questions they have around fitting PostHog into their stack.
- Act as strategic partners in achieving business goals.
- Adapt to varied levels of engagement while ensuring value for everyone.
- Encourage time spent in PostHog, trying things out. Adoption can be fun!
- Share best practices to leverage PostHog tailored to specific use cases.

### Internal process

#### Customer Analytics view

**Comprehensive onboarding view** (<PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts?view=01a11d0a-3430-73f3-be27-777e0b6c904b">link</PrivateLink>)

The view is automatically sorted by Onboarding Priority. The formula weights MRR, renewal date, when we last contacted the account, and more, so you mostly work from the top to the bottom of the queue. Since our role is focused on proactively providing users with value and setting them up for success, we’ve found it’s best to contact them ~14 days before their bill renews. This gives them enough time to see our email, schedule a call, and implement potential improvements in their setup.

**Onboarding Eligibility** is calculated for you, so you never set it by hand. An account is `Eligible` when it has a next bill date, at least $500 forecasted MRR, three billed months or fewer, no CSM or AE, no active trial, and isn't cancelled or deactivated. Once it's in the pipeline it reads `In progress`, and when it's finished it reads `Done`. An account that stops qualifying drops to `Not eligible` on its own.

**Onboarding Priority** runs from 0 to 100 and only has a value on `Eligible` and `In progress` accounts. It's built from how soon the next bill is (0 to 14 days scores highest), the strongest usage or billing signal, forecasted MRR and a small ICP fit bump. Anything the team emailed in the last 13 days scores 0, so you don't double up on a teammate.

Keep an eye on “Onboarding Pipeline,” which indicates whether the account is New or Onboarding has been initiated.

In the view, you have other useful columns like OS Priority, OS Last Messaged, forecasted MRR, or who’s assigned to the account. All these help in prioritizing your work.

Maintaining good hygiene and attention to detail is key here. Keep labels up to date and make sure not to miss accounts that were recently added to the queue—they might appear at the top of the list among accounts you’ve already worked through.

Remember to add a short summary from meetings in a Note, and if you need to follow up at some point, create a Task with a due date.

#### Onboarding program - logic and sequence

There are two paths for customers to progress through the onboarding process: those who engage with us in some way, and those who show little or no engagement.

User engagement is tracked behind the scenes with the time stamp in Customer Analytics, thanks to which we can query relevant data. 

For day-to-day operations, these are the statuses we use to track users in the **Onboarding Pipeline** property:

- `1. New Account` - Where new customers land when they become eligible. `Onboarding:: Enter queue` sets it once a day and adds the `onboarding lead` tag. During the outreach, we audit the account and share observations on current usage and optimization tips. We point out any configuration issues affecting their bill or ability to use the product properly. Our main objective is oriented towards trimming unnecessary spending, and communicating our position that [we are the cheapest for every product](https://posthog.com/why). This step can also involve refunding/adjusting bills for misconfigurations, per [our policy](https://posthog.com/handbook/growth/sales/refunds).
- `2. Onboarding Initiated` - Assigned as soon as the first outreach goes out, whether the email sequence sent it or you did from your own inbox.
- `3. Onboarding Completed` - The onboarding program has been completed, by the email sequence, by the daily close-out, or by hand.
- `Sales Handoff` - Assigned to customers that we [hand over to sales](/handbook/scaled-customer-success/sales-handover). This can happen at any stage throughout the process.
- `Purchased Onboarding Call` - Assigned when someone buys our consultation via the merch store. The status is applied automatically via <PrivateLink url="https://us.posthog.com/project/2/workflows/019ae005-7196-0000-2099-ab41737ab9f6/workflow">this Workflow</PrivateLink>.
- `Onboarding Intervention` - Set by `Onboarding:: Scaled CS intervention` when it emails an unmanaged account above $20k ARR about a billing moment (more visits to the billing page, a usage spike that's also a billing spike, or a billing limit set on a product). It can land on an account at any stage except 1 and 2, and the sender becomes the account's Onboarding specialist for 30 days.

The last three are not numbered, as they happen "outside" of the regular pipeline.

You don't need to keep tags or dates in step by hand. `Onboarding:: Stage reactor` does it on every stage change: it adds `onboarding lead` on stages 1 and 2, swaps it for `onboarding completed` at the end, and stamps the date the account first reached each stage. The first teammate to email an unassigned stage 1 or 2 account from their own inbox becomes its **Onboarding specialist**, and the specialist is cleared when the account is completed or handed to sales.

See [Email sequence](/handbook/scaled-customer-success/email-sequence) for who writes the first email, when to follow up, and [how we track clicks](/handbook/scaled-customer-success/email-sequence#link-tracking).

#### Account analysis for outreach and meetings

-   Take a look at the [Metabase primer](https://posthog.com/handbook/onboarding/metabase-account-analysis) and follow the tips included there.
-   Check and get familiar with the [Account health check](https://posthog.com/handbook/customer-success/health-tracking) and the [Onboarding conversations](/handbook/scaled-customer-success/conversations-playbook) pages.
-   Use our docs, and link to relevant information.
-   Check the [Matching PostHog to a business type](https://posthog.com/handbook/growth/sales/utilization-by-business-type) page to understand your customers better in general.
-   Use Wappalyzer (browser or extension) to understand the customer's tech stack better. Credentials available in 1password.

### How this is organized in Workflows

Find the trigger and steps for each automation in [Workflows](/handbook/scaled-customer-success/workflows).

### Tags

See [which tags Stage reactor updates and when](/handbook/scaled-customer-success/workflows#tags).

### Alerts and revenue tracking

We occasionally shift our attention to help customers who may need more urgent assistance. For these, we have a few types of alerts (tasks) in Customer Analytics, where Magda is a failsafe if the account doesn't have an assigned OS.

-   **Failed payments** - `Onboarding:: Automated Payment Failed` emails the customer (see [Failed payments](#failed-payments) below). The overdue alerts in `#sales-alerts` only cover a failed card payment when the account has an AE, CSM or TAM ([failed/late payments](/handbook/growth/sales/billing#failedlate-payments)), so on an onboarding account it raises no internal alert. The **Stripe delinquent** property on the account shows it. It's a good moment to reach out and offer help in figuring out their volume/billing.
-   **Upcoming large invoice alert** - It lets us prioritize the customer to touch base and make sure the bill doesn't come as a surprise.
-   **Event/Feature Flag/Replay/Error tracking spike indicator for OS** - unusually high usage that may point to a misconfiguration and require our assistance.

### Specific cases

#### How to stop automation

See [how to stop automation for one account](/handbook/scaled-customer-success/email-sequence#how-to-stop-automation).

#### How to remove an account or a specific email from our onboarding email sequence

See [how to opt out an account or suppress one address](/handbook/scaled-customer-success/email-sequence#how-to-remove-an-account-or-a-specific-email).

#### Failed payments

`Onboarding:: Automated Payment Failed` runs once a day and emails accounts at stage 1 or 2 whose payment failed. An account gets at most one email every 30 days. It skips accounts with a CSM, AE or TAM, a referral tag or no admin emails, and it ignores **Onboarding opted out** on purpose, because it's about billing rather than onboarding.

We may still see a failed payment on a customer we haven't engaged with yet. In this case, since we're unsure whether the customer is going to stay with us, we don't have to do a deep account analysis. It's enough to remind them to settle the invoice, offer help, and briefly point out obvious spikes and main drivers of the bill. 

It's enough to reach out just once, as the <SmallTeam slug="finance">finance team</SmallTeam> monitors the payments and handles the account deactivation.

Keep "payment" in the subject line. The onboarding numbers ignore any email whose subject mentions payment, overdue, unpaid or outstanding, so it won't count as onboarding outreach, and `Onboarding:: Set "Onboarding Initiated" when contacted by OS` skips a delinquent account.

When you reach out regarding a failed payment, the account should stay as `New Account` and resurface in the Customer Analytics queue before the next renewal, if the customer settles the payment. When that happens, do our regular outreach with a deep account analysis and enroll them in the program.


