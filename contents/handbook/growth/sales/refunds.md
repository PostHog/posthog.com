---
title: Refunds
sidebar: Handbook
showTitle: true
---

We know things happen and sometimes you might need to issue a refund. Here’s how we handle common scenarios:

### Learning curve

Just got off of the startup plan/new client accidentally used us a lot.

We issue refunds or credits in this category if this is the first bill >$1 and/or they meet eligibility criteria as explained below.

### Unexpected stardom

Side project sudden volume spike

We issue refunds or credits in this category if this is the first bill >$1 and/or usage spiked by >200% compared to their average usage over the past three months, and the company doesn't have any revenue, or is a hobby project.

### Under attack

Bot spike/abusive user drove traffic which in turn increased PostHog usage

We flag accounts with unusual activity spikes for review, and refund or issue credits to cover the overage amount once the issue has been resolved. The issued amount covers any amount exceeding the average usage of the three months preceding the spike.

### Wrong setup

New feature trial with incorrect configuration

We issue refunds or credits in this category if the customer was charged for features they didn't intend to use due to default settings or configuration errors, and this is the first occurrence of unintended usage charges.

## Eligibility criteria

Customer must meet the following criteria to get a refund:

-   The request is made within 30 days of the billing date.
-   The customer provides a reasonable explanation for the request, fitting into one of the scenarios.
-   The account does not show signs of fraudulent activity or abuse of PostHog services.
-   In cases of volume spikes, the unusual usage has ceased and there is evidence that the customer has taken measures (like implementing a billing limit or managing event volume).

## Repeat incidents

For first incident response, we follow standard policy above and provide guidance for preventing future incidents (e.g. ask them to implement billing limits)

Subsequent incidents:
- First, check if the customer has acted on PostHog’s earlier recommendations.
- If they have not yet fixed the issue, refunds are conditional. Give them a window to implement the fix, and offer a partial refund (up to 50%) while they address it.
- If they have made good faith fixes but the issue still occurred, then we issue a full or partial refund depending on severity.
- Always warn that repeated incidents may not be refunded again.
- For third incident and beyond, refunds may be declined unless there are extraordinary circumstances (e.g. a PostHog bug).

## Request channels and processing

Refund requests can come through different channels:

In-app ticket

-   <SmallTeam slug="support">Support team</SmallTeam> reviews the request, issues refund or credits based on the eligibility and criteria outlined above, and responds to customer.

Contact sales form or email to sales@posthog.com
Account Executives can direct these to the <SmallTeam slug="support">Support team</SmallTeam> using the ticket emoji in the #website-contact-sales Slack channel to auto-create a support ticket

Large account requests

-   For large accounts managed by an AE, AE may lead the customer conversation and can loop in Support or <SmallTeam slug="revops">RevOps team</SmallTeam> as needed to process credits or refund in Stripe.

# Processing credits or refunds

## How to calculate overage amount

### Review customer usage

Before doing a refund, review customer's usage. Some useful sources:

-   Find the customer's Metabase usage dashboard (the [Metabase account analysis playbook](/handbook/onboarding/metabase-account-analysis) shows how). The 'Event counts by type last X days' insight is particularly useful here - you can change the lookback period to see a longer time range. 
-   <PrivateLink url="https://us.posthog.com/project/2/dashboard/259114">This dashboard</PrivateLink> for an overview with usage reports and invoice history.
-   <PrivateLink url="https://metabase.prod-us.posthog.dev/dashboard/139-customer-usage-breakdown?organization_id=&amp;project_id=">This dashboard</PrivateLink> to help identify issues for customers with many projects
-   You can also make a copy of <PrivateLink url="https://us.posthog.com/project/2/insights/8nLWTLHu">this PostHog insight</PrivateLink> and use organization id to review account usage. Note that the org usage report can run 2-3 times per day, so numbers may be duplicated/inflated.

What's "normal" vs "weird" usage:

-   Normal: Gradual increase, weekly patterns
-   Suspicious: Sudden 10x jumps, severe spikes
-   Bot attack: Lots of similar events

### Identify baseline usage

-   Calculate the average usage over the past three months to establish a baseline.
-   Cross check the amount calculated with the last two invoices paid by this client to make sure they're consistent.

### Calculate overage

-   Subtract the baseline usage from the spike amount to find the total overage. Example: If average monthly usage was 1 million events per month and a spike resulted in 3 million events, the overage amount would be 2 million events.

**For event-specific overages (optional):**

If you want more precision when a single event type is inflated, use the 'Event counts by type last X days' insight in the Metabase dashboard:

1. Change the lookback days to find the baseline period before the spike
2. Identify the inflated event type and compare its spike volume to the baseline
3. The difference is your overage amount for that event type

### Calculate the amount to refund/credit

-   Use the [pricing calculator](https://posthog.com/pricing) to calculate the total price for baseline and overage volumes. The difference between the two will be the refund amount.
-   Alternatively, you can use <PrivateLink url="https://quote.posthog.com">QuoteHog</PrivateLink> - go to the usage history tab, build a price option from a specific month's usage, and subtract the inflated volume to see what the bill would have been without the spike.
-   Don't just put in the overage amount in the calculator - doing this would give you the wrong amount because of our tiered pricing structure. Calculating the difference between regular usage and usage with overage is the accurate way to calculate actual amount.
-   Add a [private note](/handbook/support/posthog-support#private-notes) on the support ticket with a breakdown of calculations, the baseline average, and the overage. This transparency can be helpful if the customer has questions.

### Refund or credit?

-   Issue credits if the customer's period hasn't ended yet and the invoice isn't finalized. It is much easier and better for users and us to avoid payment if we can!
-   If invoice is finalized and this is a first time request, issue a refund via a credit note (do not use the refund button, this is important for correct revenue attribution).
-   If the customer has overdue invoices and needs changes on that, we need to apply credit notes.
    -   **Pay-as-you-go customers:** billing support issues the credit note. If the unpaid invoice blocked the customer from subscribing, set `is_blocked_from_subscribing` to `false` in their Stripe customer metadata when the balance is resolved. If the credit note writes off an uncollectible balance, [ask finance](/handbook/growth/sales/billing#settlements-write-offs-and-recoveries) first.
    -   **Contract and prepaid customers:** escalate to RevOps.
-   **Pay-as-you-go customers:** issue credits if the period hasn't ended and the invoice isn't finalized. If the invoice has been finalized, issue a refund via billing admin.
-   **Prepaid customers (annual contracts or self-serve credit purchases):** don't add a credit. Wait until the invoice with the spike is issued, then go to Billing Admin → the invoice → **Start refund** and choose **Balance first**. This puts their prepaid credits back.
    -   **Why:** prepaid credits already paid for the spike, so it counts as revenue. A free credit doesn't undo that and our revenue model counts it again when it's used.
    -   **Amount:** refund the spike's share of each product line, using the invoice amounts (should be at list price). If the spike covers a whole line, copy that line's amount. If not, price the usage with and without the spike and refund the difference. Split by invoice if the spike crosses billing periods.
    -   **Card payments:** if the card paid part of the invoice, ask RevOps before refunding.


## How to issue refunds or credits

### Issuing credits

Before you start, check whether the customer is prepaid (annual or prepurchased credits). If they are, use the refund flow in [Refund or credit?](#refund-or-credit) instead of the steps below.

1. Go to <PrivateLink url="https://billing.posthog.com/admin/">billing admin</PrivateLink>
2. Next to 'Credits', click on 'Add'
3. In the 'Customer' field, use the drop-down menu to find your customer
4. In the 'Amount' field, set an amount of credits you wish to issue for this customer
5. In the 'Reason' field, select a reason which best describes why you're issuing the credits
6. Add an optional note in the 'Notes' field
7. Include an optional link in the 'Reference link' field, e.g. support ticket, Slack message link, etc.
8. Click 'Save and view'
9. After saving, you'll land on the customer view in Billing Admin — confirm the credit now appears on the customer's balance there. You don't need to check Stripe.

### Issuing a refund
Refunds are now initiated through Billing Admin and finalized in Stripe via a credit note. 

There are two ways to reach the Add Refund screen.

*Option A:*

1. Navigate to Billing Admin → Customers.
2. Find the right Customer (search by organization ID or customer ID).
3. Once in the Customer view, scroll down to _Related invoices_ section. Find the right one (you can identify it by its id, dates or amount).
4. Click on "Start refund"

*Option B:*

1. Navigate to Billing Admin → Invoices.
2. Find the right invoice (search by invoice ID, organization ID, etc).
3. Click and open the invoice view. 
4. Once in the view, click on the top right button "Start refund"

Once you do that (through any of the two options), you'll land on the "Add refund" screen. From there, you can continue with the refund:

1. Allocate refund amounts per product. Refunds must be issued per product. Enter the refund amount for each affected product. You may need to do more math here: for an event spike refund may span Product Analytics, Person Profiles, and Group Analytics. Billing Admin does not automatically split refunds across products, you must do the math and allocate amounts manually. As you enter per product amounts, the total refund amount updates automatically.
2. Select refund reasons: Choose a Stripe refund reason (required) and select an internal reason (used for internal reporting and analysis)
    - Only use the `Fraudulent` Stripe reason for payment fraud, e.g. a stolen card. Stripe then adds the customer's email and card to the Radar blocklists, and blocks their future payments. If the customer was a victim of abuse or had unwanted usage (e.g. project token abuse), use a different Stripe reason and record the details in the internal reason and notes.
3. Add any relevant notes or context (e.g. support ticket, Slack link, short explanation)
4. Once you review everything and all looks good save the refund in Billing Admin. This will issue a Stripe credit note, which is processed as a refund to the customer’s default payment method. Stripe automatically sends a notification email to the customer.

### Fixed fee product refunds
For fixed-fee subscriptions (e.g. Boost plan), Stripe’s default proration behavior can cause double crediting.

Example: A customer subscribes to a fixed fee add on by accident and requests a refund. After we issue a credit note, they cancel their subscription. When this happens, Stripe automatically creates a prorated “unused time” line item on the next upcoming invoice. This results in the customer being credited twice:
- once via the manual credit note
- again via the prorated unused time credit

To prevent overcrediting, we need to manually delete the pending invoice item that Stripe creates after the subscription cancellation.

Steps:
1. Find customer profile in Stripe (you can search by organization id)
2. Locate the proration adjustment under Pending Invoice Items.
3. Manually delete the line item.
4. Add a private note on the support ticket documenting that the proration line was removed to avoid double crediting.

### Spotting suspicious stuff - watch out for:

-   Multiple accounts that seem connected - easiest way to spot this is to look up user profile in Vitally and check connected accounts. If one email is connected to multiple accounts it is good to check previous requests and refunds on all related accounts as well.
-   High refunds notice in Stripe (This will appear as a yellow box notification next to the customer's name on the customer page in Stripe)
-   Usage that doesn't make sense for customer size, or business details don't add up

### When to escalate to RevOps

-   Something seems off
-   They've asked for multiple refunds lately
-   The case doesn't match the simple cases above
-   Need to create or modify an invoice for the correction. <SmallTeam slug="support">Support team</SmallTeam> should not create or modify invoices. Invoicing responsibilities will be handled by RevOps to maintain accuracy.

Account size and credit size aren't reasons to escalate. If the credit clearly fits one of the scenarios above and nothing else on the list applies, use your judgement and issue it. Before you do, check the account for previous credits, since repeat incidents follow the rules above. Add a note with your calculation (the bill with and without the extra usage) and a reference link so others can see why you gave it. RevOps may review credits from these notes after the fact and ask any follow up questions.

When you'd like to escalate: Post in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink> and tag the <SmallTeam slug="revops">RevOps team</SmallTeam> Slack group with what you checked, what you think we should do, and any other relevant context, and attach a private note to the ticket linking to the conversation. RevOps will review usage trends and customer lifecycle (e.g. new client, high-value account) to figure out next steps.

### Our approach

We'd rather fix unexpected usage issues than have customers pay one massive invoice and then reduce spending or leave us. The goal is to maintain a fair, transparent relationship that works for everyone in the long term.

### Trial periods and usage spikes

-   We're generous with trial periods for actively engaged new ICP customers
-   Tag accounts as "trial" in the billing system. If they're already paying when actively testing the product, tag the <SmallTeam slug="revops">RevOps team</SmallTeam> in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink> for proper tagging and revenue recognition
-   If you spot accidental usage spikes, proactively reach out and work with customers to reduce their spend to fit their budget and needs
-   When you're unsure about handling a specific case, tag the <SmallTeam slug="revops">RevOps team</SmallTeam> in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink> for review
