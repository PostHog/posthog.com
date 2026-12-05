---
title: Renewals
sidebar: Handbook
showTitle: true
---

## Renewal principles

Prepaid credit plans (usually expiring 12 months after the contract was signed) work for both sides. Customers get a discount, and we get confirmed revenue.

When estimating the renewal amount, accurately project how many credits the customer will need over the next 12 months (or whatever period applies — e.g. 6 months if they prepaid for 6). This isn't the time to upsell. Drive that later through product usage.

For mechanics, see [Contract rules](/handbook/growth/sales/contract-rules) and [How to create contracts](/handbook/growth/sales/contracts).

## When to start

- **Customers on track to use up all their credits early:** 3 months before they are due to run out of credits.
  -  The credit bot will ping you in Slack if a customer is set to run out of credits before their renewal date, but you should also keep on top of their credit burn proactively as their CSM. 
- **Other customers:** 3 months before the credit expiry date.
  - At the 3-month mark, the renewal workflow pings you in #sales-alerts.

If you've turned on [automatic renewal quotes](/handbook/growth/sales/contracts#automatic-renewal-quotes) in QuoteHog, you will also get a notification in #sales-alerts when your quote draft in QuoteHog is ready for your review.

Customers who fit into either of the above buckets will also appear on the <PrivateLink url="https://us.posthog.com/project/2/insights/OXGSYc9k">CSM Managed — credits expiring in next 3 months</PrivateLink> insight.

Start with a message in the shared Slack channel — the person you worked with last time might not be the right contact now. Flag the renewal date and ask about preferred next steps.

As things progress, [update the renewal opportunity](/handbook/growth/sales/crm#renewal-pipeline) in Salesforce.

## Timing your renewals with billing

Once a billing period has been invoiced, we can't backdate a contract start date into it, so a renewal that lands late leaves the customer with a separate invoice the new credits can't cover. This is your true renewal deadline, and you must plan your renewals with this in mind.

Work back from the end of the customer's final billing period (if they are going to expend their credits early, work from the final billing date partially covered by credits). **As soon as the amount is agreed upon send the order form out for signature in PandaDoc**. Ideally this is at least 2 months before the end of the final billing period. Sending the paper early lowers the odds of a problem but can't remove it. Customers routinely route our order form through their own procurement or e-signature system, and once they do you no longer control when it gets signed. Ask early whether the signer will be available and whether the form has to go through an internal system.

Regardless, have a checkpoint the week before the final billing period closes. If signature is going to slip, either:

1. **Ask RevOps to pause collection.** Ask in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink>. If the invoice hasn't been issued yet, RevOps can hold it for 48 hours so the credits land first. The pause is [48 hours with no extension, and they can't pause an invoice that has already been issued](/handbook/growth/sales/contracts#flag-insufficient-credits-before-the-invoice-is-issued), so flag it as early as you can. If signature is going to take longer than 48 hours, use option 2 instead.
2. **Re-paper with the next period's start date.** If the period is going to close before signature, don't hold the original start date. Move the `Contract.EffectiveDate` to the beginning of the next billing period and tell the customer the new credits apply from that date. The period we already invoiced stays payable separately.

Tell the customer which of these is happening while the order form is still out, not after they get an invoice they weren't expecting. If a customer does end up with a balance on an already-issued invoice because the renewal slipped, that's a [refund, not a credit](/handbook/growth/sales/refunds#refund-or-credit). Credits only apply to upcoming invoices.

### When the contract dates and the billing dates don't match

The credit expiry date comes from the customer's metadata in Stripe (`annual_plan_starts_at`, `annual_plan_ends_at`, and `credit_expires_at`), not from the date on the order form. The two should not disagree. If for some reason the contract didn't have the right start date, we should note the mismatch with an explanation in opportunity record.

Check the order form dates against <PrivateLink url="https://billing.posthog.com/admin/">billing admin</PrivateLink> or Stripe when you start a renewal. If they don't match, you own the cleanup as the account owner:

1. Ask the <SmallTeam slug="revops">revops team</SmallTeam> in #team-revops which date is correct, and ask them to correct the metadata if the order form is right.
2. Add a comment on the opportunity that records both dates, the confirmed date, and the reason they differ. The next person on the account must not have to repeat the investigation.
3. Update the renewal opportunity dates to the confirmed dates, including the close date and the contract start date.

Do this as soon as you find the mismatch. The renewal dates drive the ping in #sales-alerts, so a stale date makes the renewal start late.

## Unique renewal cases

### Customers with credits expiring at end of contract

If a customer has a balance when their contract ends, the credits expire and they move to monthly payments. We have [rules](/handbook/growth/sales/contract-rules#when-they-will-end-the-contract-term-with-credit-remaining) to let customers carry over credits on a flat renewal or higher.

If you spot a customer trending this way, reach out early to explain the credit expiry and the options. Use the call to explore projected growth and other use cases. Start the renewal conversation 3 months out so you have time to explore new features and figure out if the carry-over is worth it for them.

### Customers moving to monthly

If a customer moves to monthly payments at the end of their contract, even for one month, set the renewal opportunity to Closed - Lost. Set the Loss Reason to `Moved to monthly`.

When you start to move them back to credits, do not reopen the old renewal opportunity. Create a new opportunity with the record type "Existing - Convert to Annual" and the type "Annual Contract" (see [opportunity record types](/handbook/growth/sales/crm#opportunity-record-types)). When this opportunity is Closed Won, Salesforce creates the next renewal opportunity automatically.

### Customers with irregular contracts

Many customers are on legacy contracts that don't follow our [contract rules](/handbook/growth/sales/contract-rules) — non-Net 30 payment terms, unique discounts, legacy pricing, monthly or quarterly payments.

Prioritize migrating these customers to standard pricing and discounts. The conversations may be difficult, but stick to handbook pricing whenever reasonable — and share the handbook directly to back up your point. Use your judgment on when an irregular term is a deal-breaker worth keeping, and then get approval from <TeamMember name="Simon Fisher" showOnlyFirstName photo /> (<TeamMember name="Ben Bradley" showOnlyFirstName photo /> as backup) before sharing it with the customer.

### Customers who are leaving

When a customer tells you they are leaving, they often ask to drop Enterprise before their last day. Only the [Billing Team](/handbook/growth/sales/billing#plans) can make that change, so ask in #team-billing with the organization ID.

Do these in order:

1. **Get the exports done first.** Removing Enterprise can lower events retention, and expired events can be deleted for good. Follow [Check retention before you suggest a downgrade](/handbook/customer-success/cost-optimization#check-retention-before-you-suggest-a-downgrade): a [batch export](/docs/data-pipelines/batch-exports) with a [backfill](/docs/data-pipelines/batch-exports#backfills-exporting-historical-data), and confirm the backfill finished.
2. **Ask the customer to confirm in writing** that the exports are complete and that they want Enterprise off now. Keep that message to quote to billing.
3. **Ask billing to remove it,** quoting the customer's message, and say when they leave. Ask billing to tell you what the change does before they make it.
4. **Tell the customer what changed.** Removing Enterprise mid-cycle on pay-as-you-go has returned the unused time as credit against the next invoice, but ask billing to confirm that before you tell the customer, because the [plan update steps](/handbook/growth/sales/billing#updating-subscriptions) don't prorate. A customer who leaves before then may never use that credit. When they cancel, they get a final invoice. Tell them you'll send its total once it exists, then send it.

Prepaid contracts work differently. See [When a customer doesn't renew their credit purchase](/handbook/growth/sales/contract-rules#when-a-customer-doesnt-renew-their-credit-purchase) for what happens to remaining credits, and ask billing about anything else.

## Renewal discussions

Do these on a call. There are a lot of moving parts and talking through it works best.

Before the call:

- Review the customer's usage and start a quote in <PrivateLink url="https://quote.posthog.com/">Quotehog</PrivateLink>.
- For usage data beyond the last 6 months, use <PrivateLink url="https://us.posthog.com/project/2/dashboard/374922">this PostHog dashboard</PrivateLink> and edit the variables.
- Check if they're on a legacy pricing tier — either move them to standard pricing or factor it into your quote.

Use the call to learn about their PostHog experience so far and what's coming up next. It's also a good chance to explain how contracts, credits, and discounts work — our [pricing philosophy](/pricing/philosophy) and [contract rules](/handbook/growth/sales/contract-rules) pages are useful references.

When walking through the quote, start with past usage and anchor to their main products (there can be a lot of numbers). Explain how you projected each product's usage. Check in throughout to make sure your assumptions still hold.

After the call, share the public quote link with the customer along with any usage info you discussed.

## What to do when things aren't moving forward

If you are struggling to move things along either because the customer isn't engaging with you or you don't know who the right contact person is, ensure you do the following at least 2 months before the date when they need to renew.  If things don't move forward within 2-3 working days, move on to the next step.

1. Message active users either via Slack (ideal) or Email (less ideal) to see if they know who the right person is to engage with on the renewal.
2. Check who signed the current order form in PandaDoc - it may be that they aren't an active user of PostHog so try and get in touch with them if you haven't already.
3. Prepare an order form in PandaDoc and send it to the person who is the owner of the PostHog account, or the previous signer.  Use your best judgement here - an account owner who is active is likely the best bet, whereas if the owner hasn't been seen in months then they may have moved on from the company.  LinkedIn could help you figure out whether these folks are still at the customer.  At the very least PandaDoc will tell you if the email and order form have been viewed and forwarded.
4. Check Stripe to see if we have a finance contact on file - get in touch with them to let them know that 
   1. As we haven't got a signed order form they will lose their discount and will be paying $X more per month going forward.
   2. We need a valid credit card on file which we will automatically charge.
   3. Let them know the date of the first monthly payment and expected amount they will be billed.
5. If you still haven't heard anything from finance, send the information from step 4 to all active users and owners/admins in the account.
6. If you get to this point and you still haven't secured the renewal, Closed - Lost the renewal opportunity and follow our [failed payment process](/handbook/growth/sales/billing#failedlate-payments) if their first monthly invoice isn't paid, or we don't have a valid card on file.

In any situation where an account moves from annual to monthly, we need to make sure the information in step 4 is made clear to them well ahead of their credit running out. A direct conversation should be had, confirming the change in price, the expected charges, and that there is a valid card on file.
