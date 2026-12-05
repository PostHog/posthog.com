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

As things progress, keep the renewal opportunity in Salesforce up to date. See [renewal hygiene](#renewal-hygiene).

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

## Renewal hygiene

Salesforce creates the renewal opportunity for you when the previous annual contract is Closed Won. We forecast renewals from these opportunities, so move yours through the stages below as the renewal progresses. For how opportunities work in general, see [opportunities in our CRM](/handbook/growth/sales/crm#opportunities).

Timings are measured from the credit expiry date or the projected run-out date, whichever comes first.

| Stage | Probability | Forecast category | When | What it means | Exit criteria |
| --- | --- | --- | --- | --- | --- |
| Churn Risk | 20% | Pipeline | Anytime prior to renewal | The customer is not engaged in the renewal conversation, and is actively at risk of churning. | The account is no longer at risk. |
| Upcoming | 50% | Pipeline | Until 3 months out | The opportunity exists and the renewal conversation hasn't started. | We've entered the 3-month renewal window and you've confirmed the date the customer would otherwise move to monthly. |
| Engaged | 60% | Best Case | 3 months out | You've raised the renewal and the customer is getting the right people into the conversation. | The signer and the budget owner are identified and part of the conversation. You know the process to get the order form signed. |
| Sizing | 70% | Best Case | 3 to 2 months out | You've discussed the renewal and shared a quote. | Credit amount, discount, term, and start date are agreed in writing. |
| Commercial Review | 80% | Commit | 2 months before the final billing period ends | The order form is out for signature in PandaDoc. | The order form is signed. |
| Closed Won | 100% | Closed | | The order form is signed. | Opportunity is closed, following the guidelines in our [CRM handbook page](https://posthog.com/handbook/growth/sales/crm#opportunity-closure-details).|
| Closed Lost | 0% | Omitted | | The customer decides not to renew, or pays a monthly invoice, even one partly covered by credits. | Opportunity is closed, following the guidelines in our [CRM handbook page](https://posthog.com/handbook/growth/sales/crm#opportunity-closure-details).|

### Forecast category

Each stage sets a default forecast category, so you only change it when your confidence differs from the default:

- **Commit** - the customer has confirmed they will renew and you expect signature before the Close Date.
- **Best Case** - the customer is engaged and there is no known risk.
- **Pipeline** - you haven't raised the renewal yet, or it's at risk: the customer is silent, evaluating a competitor, or usage is falling.

Moving the stage resets the category to the default, so check your change again after you move the stage.

If a customer goes quiet, leave the stage where it is, move the forecast category to Pipeline, and follow [what to do when things aren't moving forward](#what-to-do-when-things-arent-moving-forward).

### Keeping the opportunity up to date

1. **When you start the renewal,** check the opportunity dates against billing admin or Stripe, and fix them if [they don't match](#when-the-contract-dates-and-the-billing-dates-dont-match).
2. **On a cadence,** update the stage, [Next Steps, and Next Step Date](/handbook/growth/sales/crm#opportunity-notes). Updates you write in the account review notebook (<PrivateLink url="https://us.posthog.com/project/2/notebooks/4y8jtyiF">CS NA</PrivateLink>, <PrivateLink url="https://us.posthog.com/project/2/notebooks/ArJeewLg">CS EU</PrivateLink>) are passed to the Salesforce opportunity automatically.
3. **As terms firm up,** update Amount to the value you expect the renewal to close at, and fill in Term, Total Credit Amount, Discount, and Products, including add-ons. Leave ARR up for renewal as it is, so we can see growth or contraction against the last contract.
4. **Before the order form goes out,** set the Contract Start Date to the start of the billing period the new credits must cover. If the previous contract end date is aligned with a billing date, Salesforce will copy it over. Regardless, review and confirm it is correct. See [contract timing rules](/handbook/growth/sales/contracts#contract-timing-rules).
5. **When you send the order form,** add the PandaDoc link to the Contract Link field.
6. **The week before the final billing period closes,** run the [signature checkpoint](#timing-your-renewals-with-billing).
7. **Close it on the day it happens.** When the order form is signed, set Closed Won. This posts in #closed-won, where the [deal desk automation](/handbook/growth/revops/closed-won-deal-desk) picks it up and tags you if anything is missing. When the customer pays a monthly invoice, set Closed Lost and follow [customers moving to monthly](#customers-moving-to-monthly). In either instance, follow the [guidelines in our CRM handbook page for closing opportunities](https://posthog.com/handbook/growth/sales/crm#opportunity-closure-details).

## Unique renewal cases

### Customers with credits expiring at end of contract

If a customer has a balance when their contract ends, the credits expire and they move to monthly payments. We have [rules](/handbook/growth/sales/contract-rules#when-they-will-end-the-contract-term-with-credit-remaining) to let customers carry over credits on a flat renewal or higher.

If you spot a customer trending this way, reach out early to explain the credit expiry and the options. Use the call to explore projected growth and other use cases. Start the renewal conversation 3 months out so you have time to explore new features and figure out if the carry-over is worth it for them.

### Customers moving to monthly

If a customer pays a monthly invoice at the end of their contract, even one partly covered by credits, set the renewal opportunity to Closed - Lost. Set the Loss Reason to `Moved to monthly`.

When you start to move them back to credits, do not reopen the old renewal opportunity. Create a new opportunity with the record type "Existing - Convert to Annual" and the type "Annual Contract" (see [opportunity record types](/handbook/growth/sales/crm#opportunity-record-types)). When this opportunity is Closed Won, Salesforce creates the next renewal opportunity automatically.

### Customers with irregular contracts

Many customers are on legacy contracts that don't follow our [contract rules](/handbook/growth/sales/contract-rules) — non-Net 30 payment terms, unique discounts, legacy pricing, monthly or quarterly payments.

Prioritize migrating these customers to standard pricing and discounts. The conversations may be difficult, but stick to handbook pricing whenever reasonable — and share the handbook directly to back up your point. Use your judgment on when an irregular term is a deal-breaker worth keeping, and then get approval from <TeamMember name="Simon Fisher" showOnlyFirstName photo /> (<TeamMember name="Ben Bradley" showOnlyFirstName photo /> as backup) before sharing it with the customer.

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
