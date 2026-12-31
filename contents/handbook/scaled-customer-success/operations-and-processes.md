---
title: Operations and processes
sidebar: Handbook
showTitle: true
---

The <SmallTeam slug="scaled-customer-success">Scaled Customer Success team</SmallTeam> does two things: it onboards new accounts, and it reaches out to bigger accounts that nobody manages (the Scaled CS intervention).

The onboarding pipeline is high volume and high velocity. It takes all new accounts that are forecasted to spend $500 or more a month and are not otherwise engaged by Sales/CSM. Onboarding is a linear flow moving from initial outreach to confirming the product is configured properly, ending with customers who are happy paying multiple bills. We aim to keep engagements to ~8 weeks, or 2 full billing periods, but in practice, there is some spillover depending on responsiveness.

The [Scaled CS intervention](/handbook/scaled-customer-success/scaled-cs-intervention) emails unmanaged accounts above $20k ARR when they hit a billing moment, like a usage spike or a billing limit that starts dropping data. It has its own page. This one covers onboarding.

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

The **Comprehensive onboarding view** (<PrivateLink url="https://us.posthog.com/project/2/customer_analytics/accounts?view=01a11d0a-3430-73f3-be27-777e0b6c904b">link</PrivateLink>) covers all accounts. It shows every account in the onboarding queue, one row per account with key information at a glance.

The three Scaled CS views are for a single account. Open an account and they appear as tabs across the top. If you don't see them, click **Configure tabs** and add them.

- **Scaled CS: main view** shows onboarding quick info, the pipeline, conversations, notes, tasks, meetings, Sales info, users, billing limits, trial info, and automations.
- **Scaled CS: product usage** shows events, libraries, and session replay settings for US accounts.
- **Scaled CS: billing breakdown** shows spend and forecasts by product, past bills, credits, and refunds.

The **Team Onboarding** sidebar shows several properties by default. A property is in the defaults because the whole team uses it in day-to-day work. You can pin more properties to your own sidebar or stay with the team's defaults. To add properties to your sidebar, click the gear in **Properties** in the left sidebar.

Example use cases for these properties:

- **Preparing outreach:** Use **Forecasted MRR**, **Onboarding Next Bill At**, **Onboarding Pipeline**, and **Check-in status** to decide who to contact and when. Then open **Usage dashboard** to dive into usage metrics to include in your outreach.
- **Answering billing questions:** Use **Billing deep dive (onboarding)** and **Usage dashboard** to identify spikes.
- **Finding the right person to contact:** Copy **Admin emails** from **Onboarding quick info** on the main view to email all the admins on the account. If they don't reply, **Engagement metrics dashboard** shows who is most active.
- **Judging where an account is in onboarding:** **Onboarding Pipeline** shows the stage, **Onboarding Eligibility** shows whether it's in the queue, **Onboarding Priority** shows how urgent it is, and **Paid invoice count** shows how many bills it has paid.

On any account, open **Usage dashboard** from the sidebar. It opens the full breakdown for US and EU accounts. If you saved your own sidebar selection, pin it there. Don't click **Save filters** on the dashboard, or everyone will see that customer's filters.

The view is automatically sorted by Onboarding Priority. The formula weights MRR, renewal date, when we last contacted the account, and more, so you mostly work from the top to the bottom of the queue. Since our role is focused on proactively providing users with value and setting them up for success, we’ve found it’s best to contact them ~14 days before their bill renews. This gives them enough time to see our email, schedule a call, and implement potential improvements in their setup.

**Onboarding Eligibility** is calculated for you, so you never set it by hand. An account is `Eligible` when it has a next bill date, at least $500 forecasted MRR, three billed months or fewer, no CSM, AE, TAM, or Growth TAM, no active trial, and isn't canceled or deactivated. Once it reaches `2. Onboarding Initiated` it reads `In progress`, and when it's finished it reads `Done`. An account at `1. New Account` that stops qualifying drops to `Not eligible` on its own. The view only shows `Eligible` and `In progress` accounts at stage 1 or 2, so it then drops out of the view.

**Onboarding Priority** runs from 0 to 100 and only has a value on `Eligible` and `In progress` accounts. It's built from how soon the next bill is (0 to 14 days scores highest), the strongest usage or billing signal, forecasted MRR and a small ICP fit bump. Anything the team emailed in the last 13 days scores 0, so you don't double up on a teammate.

Keep an eye on “Onboarding Pipeline,” which indicates whether the account is New or Onboarding has been initiated.

The view also shows **Check-in status**, **Onboarding Next Bill At**, **Forecasted MRR**, **Paid invoice count**, **OS Last Messaged**, and the **Onboarding specialist**. All these help in prioritizing your work.

Maintaining good hygiene and attention to detail is key here. Keep labels up to date and make sure not to miss accounts that were recently added to the queue—they might appear at the top of the list among accounts you’ve already worked through.

Remember to add a short summary from meetings in a Note, and if you need to follow up at some point, create a Task with a due date.

#### Onboarding program - logic and sequence

There are two paths for customers to progress through the onboarding process: those who engage with us in some way, and those who show little or no engagement.

User engagement is tracked behind the scenes with the timestamp in Customer Analytics, thanks to which we can query relevant data.

For day-to-day operations, these are the statuses we use to track users in the **Onboarding Pipeline** property:

- `1. New Account` - Where new customers land when they become eligible. `Onboarding:: Enter queue` sets it once a day and adds the `onboarding lead` tag. During the outreach, we audit the account and share observations on current usage and optimization tips. We point out any configuration issues affecting their bill or ability to use the product properly. Our main objective is oriented towards trimming unnecessary spending, and communicating our position that [we are the cheapest for every product](https://posthog.com/why). This step can also involve refunding/adjusting bills for misconfigurations, per [our policy](https://posthog.com/handbook/growth/sales/refunds).
- `2. Onboarding Initiated` - Assigned as soon as the first outreach goes out, whether the email sequence sent it or you did from your own inbox.
- `3. Onboarding Completed` - The onboarding program has been completed, by the email sequence, by the daily close-out, or by hand.
- `Not Eligible` - Where a `1. New Account` account goes after its **Onboarding Eligibility** has read `Not eligible` for 14 days, if nobody has emailed it and it has no Onboarding specialist. `Onboarding:: Leave queue when not eligible` sets it once a day, and `Onboarding:: Enter queue` brings the account back to `1. New Account` once it's eligible again.
- `Sales Handoff` - Stage reactor moves an account here when we refer it from stage 1, 2, or 3, `Onboarding Intervention`, or `Purchased Onboarding Call`. See [how to refer an account to Sales](/handbook/scaled-customer-success/sales-handover#lead-creation).
- `Purchased Onboarding Call` - Assigned when someone buys our consultation via the merch store. The status is applied automatically via <PrivateLink url="https://us.posthog.com/project/2/workflows/019ae005-7196-0000-2099-ab41737ab9f6/workflow">this Workflow</PrivateLink>.
- `Onboarding Intervention` - Set when we reach an unmanaged account above $20k ARR that isn't at stage 1 or 2, either with an automated email about a billing moment or by emailing it after a negative survey response. Nobody becomes its Onboarding specialist. See [Scaled CS intervention](/handbook/scaled-customer-success/scaled-cs-intervention).

The last four are not numbered, as they happen "outside" of the regular pipeline.

The first teammate to email an unassigned stage 1 or 2 account becomes its **Onboarding specialist**. This includes the sender of an automated email. Stage reactor clears the specialist at `3. Onboarding Completed`, `Sales Handoff`, `Purchased Onboarding Call`, or `Not Eligible`. When **Check-in status** prompts you to follow up, check whether the customer tried your suggestions and offer help.

See [Email sequence](/handbook/scaled-customer-success/email-sequence) for who writes the first email, when to follow up, and [how we track clicks](/handbook/scaled-customer-success/email-sequence#link-tracking).

#### Account analysis for outreach and meetings

-   Use the [Customer Analytics views](#customer-analytics-view) and the [account analysis checklist](/handbook/onboarding/metabase-account-analysis#what-to-pay-attention-to) to review billing and product usage.
-   Check and get familiar with the [Account health check](/handbook/customer-success/health-tracking) and the [Onboarding conversations](/handbook/scaled-customer-success/conversations-playbook) pages.
-   Use our docs, and link to relevant information.
-   Check the [Matching PostHog to a business type](/handbook/growth/sales/utilization-by-business-type) page to understand your customers better in general.
-   Check the **Tech Stack Signals** property on the account. It lists the competing tools the customer uses, each next to the matching PostHog product. For anything it misses, use Wappalyzer (browser or extension). Credentials available in 1Password.

### How this is organized in Workflows

Find the trigger and steps for each automation in [Workflows](/handbook/scaled-customer-success/workflows).

### Tags

See [which tags Stage reactor updates and when](/handbook/scaled-customer-success/workflows#tags).

### Alerts and revenue tracking

Customer Analytics assigns tasks to the account's Onboarding specialist, or to Magda if the account has none. A sales handoff clears the specialist, so "Sales disqualified this referral" goes to the specialist who held the account at handoff. It goes to Magda if there was no specialist at handoff.

-   **Failed payments** - `Onboarding:: Automated Payment Failed` emails the customer (see [Failed payments](#failed-payments) below). The overdue alerts in `#sales-alerts` only cover a failed card payment when the account has an AE, CSM or TAM ([failed/late payments](/handbook/growth/sales/billing#failedlate-payments)), so on an onboarding account it raises no internal alert. The **Stripe delinquent** property on the account shows it. It's a good moment to reach out and offer help in figuring out their volume/billing.
-   **Billing limits** - The **Billing Limits Hit** property on the account names the products where a billing limit is dropping the customer's data right now, or reads `None`. It can be up to about 6 hours behind.
-   **Consider referring to sales** - Every Wednesday, the workflow checks which accounts might be ready for a [sales handover](/handbook/scaled-customer-success/sales-handover). An account can get this task at most once every three years.
-   **Check in after the meeting** - A task 14 days after a meeting, unless the account has finished onboarding by then.
-   **Negative survey response** - A task for a negative product survey response from an account at stage 1 or 2, with a summary of what the customer said.
-   **Sales disqualified this referral** - A task 28 days after a `Sales Handoff`, if sales disqualified the account in the meantime. Check whether it should come back to onboarding.

### Specific cases

#### How to stop automation

See [how to stop automation for one account](/handbook/scaled-customer-success/email-sequence#how-to-stop-automation).

#### How to remove an account or a specific email from our onboarding email sequence

See [how to opt out an account or suppress one address](/handbook/scaled-customer-success/email-sequence#how-to-remove-an-account-or-a-specific-email).

#### Failed payments

`Onboarding:: Automated Payment Failed` emails accounts at stage 1 or 2 whose payment failed, at most once every 30 days. [Workflows](/handbook/scaled-customer-success/workflows#emailing-customers) lists what it skips. It ignores **Onboarding opted out** on purpose, because it's about billing rather than onboarding.

We may still see a failed payment on a customer we haven't engaged with yet. In this case, since we're unsure whether the customer is going to stay with us, we don't have to do a deep account analysis. It's enough to remind them to settle the invoice, offer help, and briefly point out obvious spikes and main drivers of the bill. 

It's enough to reach out just once, as the <SmallTeam slug="finance">finance team</SmallTeam> monitors the payments and handles the account deactivation.

Keep "payment" in the subject line. The onboarding numbers ignore any email whose subject mentions payment, overdue, unpaid or outstanding, so it won't count as onboarding outreach, and `Onboarding:: Set "Onboarding Initiated" when contacted by OS` skips a delinquent account.

When you reach out regarding a failed payment, the account should stay as `1. New Account` and resurface in the Customer Analytics queue before the next renewal, if the customer settles the payment. When that happens, do our regular outreach with a deep account analysis and enroll them in the program.


