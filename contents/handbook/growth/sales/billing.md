---
title: Billing
sidebar: Handbook
showTitle: true
---


## Managing billing

> This section explains how PostHog's billing system works. Most billing operations described below are handled exclusively by the <SmallTeam slug="billing" /> and are not self serve. Use Billing admin to [switch an existing platform package](#switch-an-existing-platform-package) at the standard price. Sales should coordinate with the <SmallTeam slug="billing">billing team</SmallTeam> for other billing modifications, pricing changes, or technical billing tasks.
>
> Upfront invoices and prepurchase credits for signed order forms (new contracts, renewals, and early renewals) are different. The <SmallTeam slug="revops" /> handles them. Ask in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink>.

All PostHog instances talk to a common external **Billing Service**. This service is the single point for managing billing across PostHog Cloud US, PostHog Cloud EU (and ,formerly, self-hosted customers). 

The Billing Service is the source of truth for product information, what plans are offered on those products (eg a free vs a paid plan on Session Replay), and feature entitlements on those plans. Our payment provider Stripe is the source of truth for customer information, invoices, and payments. The billing service communicates with Stripe to pull all the relevant information together before responding to customer requests.

### Credit-based Plan Automation


To ensure consistency in the setup of credit-based plans we have [Zapier Automation](https://zapier.com/app/zaps/folder/1809976) to take care of all of the Stripe-related object setup.

The <SmallTeam slug="revops" /> does the steps in this section. If you are in sales, do not do them yourself. When the order form closes, RevOps sends the upfront invoice, then applies the credits. Ask in <PrivateLink url="https://posthog.slack.com/archives/C0BSAUQENEA">#team-revops</PrivateLink> if you have a question about a deal.

For a standard annual contract, the row fill and the draft invoice are now automated. Read [closed-won deal desk automation](/handbook/growth/revops/closed-won-deal-desk) for what runs on its own and what you still do. The steps below are the manual path.

#### Loading contract details

Once an [Order Form is closed in PandaDoc](/handbook/growth/sales/contracts#routing-an-order-form-for-review-and-signature), Zapier will add a new row to the [Prepurchase credit processing table](https://tables.zapier.com/app/tables/t/01KFEYNYKVS60GR4A5PSXDX74Y) with the PandaDoc ID of the document. The table will have the following information automatically filled in: PandaDoc Order Form, Company Name, Customer Email, Credit Amount, Discount, Price, Start Date, Term, PostHog Org ID. 

##### Upfront Payment Setup

###### Step 1: Update Zapier table with existing Stripe ID

If this is a new contract for an existing customer, you will need to add their existing Stripe Customer ID manually to the table. You can find this information in Vitally under Traits. If this is a brand new customer, click “Create Stripe Customer” button to assign them a new ID.

###### Step 2: Create invoice
- Go to the [Prepurchase credit processing table](https://tables.zapier.com/app/tables/t/01KFEYNYKVS60GR4A5PSXDX74Y) and click “Create Invoice - Upfront”. This will:
  - Create a draft Invoice object against the Stripe Customer Object.
  - Add the ID of the Invoice to the table (for easy review later on). The due date of the invoice will be the Contract Start Date + 30 days which are our standard payment terms. You might need to manually change this if we have different terms with the customer.

###### Step 3: Verify invoice details and send
- Click the invoice link in the table to open it in Stripe, or use the Invoice ID to locate the invoice in Stripe. 
- Ensure all details are correct, particularly the Customer’s Billing/Shipping addresses and Tax ID on the Customer object.
- If the customer has an existing credit balance in Stripe (common for renewals), remove the credit before sending the invoice. Otherwise, Stripe will automatically apply the credit balance to the invoice. After the invoice is sent, you can reapply the credit. 
- Send the invoice to the customer. Ensure that the customer is aware that payment is via bank transfer only (no credit cards and no checks). See [payment method](/handbook/growth/sales/contract-rules#payment-method).

**Do not proceed to the next steps until the invoice is sent.** Stripe pays an invoice from the customer's credit balance when the invoice is finalized. If you add credits before sending, they pay the purchase invoice itself, and the customer has nothing to pay. You don't need to wait for the customer to pay.

> For customers using Bill.com for payment, when they submit the invoice to the Bill platform it strips out the Stripe virtual account details.  You'll need to ask them to follow the instructions in this [help article](https://help.bill.com/direct/s/article/360000009246) to set the correct bank details for us in the Bill.com platform. The account details is provided in the invoice sent over. They'll need to make sure they use the original contact information and not your email if you're set as signer on the contract so we can process payments in the right account.  In case they don't do this, we have a default customer account on <PrivateLink url="https://dashboard.stripe.com/customers/cus_Rqm805zKTuxdqU">Stripe</PrivateLink> which the money will go to.  If this happens, mark their invoice as paid manually and then generate a new one against our default customer account to use the funds.
> **How do I know if a customer is using Bill.com for payment?** You should try and get ahead of this by asking your customer whether they use Bill.com or ask to be connected to their finance team if unsure. Bill.com invoice notifications are sent to sales@posthog.com from account-services@inform.bill.com. The [sales Google group](https://groups.google.com/a/posthog.com/g/sales) archives them, so you can search the archive directly for subject lines like "Acme Inc sent you a payment" or "A payment from Acme Inc should arrive shortly". Note any that match accounts in your book.

###### Step 4: Apply credits
- Make sure the invoice has been sent, so the credits don't pay it.
- **If customer wishes to begin using credits immediately:** return to the Zapier table and click the "Apply Credit" button.
- **If customer wishes to begin using credits  in the next billing cycle:** apply the credits at the end of the current billing cycle.

###### Step 5: Schedule subscription
- If the client has an existing subscription, no further action is needed.
- If this is a brand new account:
  - Select checkboxes for all the products the client intends to use as part of their subscription.
  - Click the "Schedule Subscription" button. Using the data from the table row where the button was clicked, this will:
    - Consolidate all of the Price IDs into a query string which the Stripe API accepts.
    - Create a Subscription Schedule (as it may start in the future) containing all of the prices. We calculate the number of iterations based on the term of the contract. An iteration in this case is 1 year, the maximum allowed by Stripe.
    - Add the ID of the Subscription Schedule to the table


### Failed/late payments

We define late payments as follows:

1. For credit-based customers, that have not made payment on an invoice and their due date has passed.  The first invoice is usually 30 days from the contract start date (Net 30) although can differ based on other contractual terms. This rule applies to all payment terms, including and not limited to annual and quarterly, regardless whether there are still credits available or not.
2. For pay-as-you-go usage-based customers, we will attempt 4 automated payments using the card we have on file.  After 4 failed payments we will stop attempting to take further payments.

In either of the above scenarios the account owner needs to take action to ensure that payment is made. The account owners are the AE, CSM, and TAM in <PrivateLink url='https://us.posthog.com/project/2/customer_analytics/accounts'>Customer Analytics</PrivateLink>. If the account has no owner, <TeamMember name="Simon Fisher" showOnlyFirstName photo /> and <TeamMember name="Ben Bradley" showOnlyFirstName photo /> handle this process. If you are an AE, remember this also has impact on your commission, as we don't pay out until the customer has paid their invoice.

You can find a list of failed and overdue payments <PrivateLink url='https://us.posthog.com/project/2/insights/qEt5N1xg'>in PostHog</PrivateLink>

> The <SmallTeam slug="finance" /> owns collections and failed payment recovery. Finance decides how and when we chase an unpaid invoice. The steps below are the default process. If a customer asks for a different plan, ask finance before you agree to it. RevOps still owns refunds and credits, but billing support issues credit notes on overdue pay-as-you-go invoices.

#### Automated reminders and alerts

PostHog Workflows send these messages for you. Do not send the same reminder yourself.

- **Payment reminders:** For an open invoice that the customer pays by bank transfer, the customer gets an email 7 days and 3 days before the due date. The email comes from collections@posthog.com and goes to the billing contacts in Stripe. The account owners are in CC.
- **Overdue alerts:** An alert in <PrivateLink url='https://posthog.slack.com/archives/C071PGWKBQS'>#sales-alerts</PrivateLink> tags the account owners at 09:00 UTC on days 1, 6, 7, 13, and 14. These are steps 1 to 5 below. Each alert tells you what to do, and links to this process, the Stripe invoice, and the customer payment page. If the customer already paid or agreed a different date, reply in the alert thread so the team knows.
  - For an invoice that the customer pays by bank transfer, day 0 is the due date.
  - For a card payment, day 0 is the first failed payment. We send this alert only if the account has an owner.

The reminders and alerts stop when the customer pays. They only go to accounts that are tracked in Customer Analytics, not ignored.

#### Step 1 - On the day their payment becomes late

As the account owner, you are tagged in an alert in <PrivateLink url='https://posthog.slack.com/archives/C071PGWKBQS'>#sales-alerts</PrivateLink>. If the account has no owner, the alert tags <TeamMember name="Simon Fisher" showOnlyFirstName photo /> and <TeamMember name="Ben Bradley" showOnlyFirstName photo /> instead.

You should reach out to any known contacts, as well as any finance email addresses we have in Stripe asking for payment to be made immediately.  For credit-based customers, you can download the Invoice PDF from the Stripe invoice page, and for monthly customers you can get the payment link from the Stripe invoice page. To get a payment update link, click on the subscription, then click actions in the top right corner and choose share payment update link. Make it easy for them to make payment by including these details in your email.

> If the billing contact left the company, or the invoice goes to the wrong person, [update the billing details in billing admin](/handbook/growth/sales/contracts#updating-the-billing-email-and-address).

> Make it clear in this outreach that if we don't receive payment in the next 7 calendar days, their user access will be suspended. If they ask for more time, ask finance. Finance decides if we change the next steps.

> If a credit-based customer asks to pay a late invoice by credit card instead, say no. Tell them to pay by bank transfer, and send the invoice PDF again. The [payment method rules](/handbook/growth/sales/contract-rules#payment-method) do not change because the invoice is late.

#### Step 2 - 1 day before suspending user access

Reach out to all active users on the account, and let them know that access will be suspended tomorrow due to the failed payment.  This often creates urgency and will get any late payment resolved.

#### Step 3 - Suspending user access

To prevent users from being able to log in you need to go to the Django admin panel for their organization, then set the "Active" field to "No", with the reason selected from the dropdown: "Access revoked due to an unpaid balance." Then, hit save.

After completing this, email or Slack all users in the organization letting them know that access has been suspended and what they can do to rectify the situation.  Also make it clear that if this isn't resolved within the next 7 days we will revert them back to the Free tier and they be subjected to the usage limits of that tier (e.g. they are likely to lose tracking data).

> If they do pay after this point make sure to re-enable user access by reversing the above in Django admin.

#### Step 4 - 1 day before cancelling their subscription

Reach out to all contacts letting them know that due to the failed payment we will be terminating their subscription tomorrow.

> Make it clear in this outreach that once the subscription is terminated they will be subject to the free tier usage limits and we won't store any data above that limit.

#### Step 5 - Cancelling their subscription

Only the billing and finance teams can cancel a subscription in Stripe. Reply in the alert thread, tag `@billing-support`, and ask them to cancel the subscription. Include the link to the Stripe subscription.

When the subscription is canceled, the billing service tells the customer automatically.

#### Repeated failed payments

A customer has *repeated* failed payments when payments have failed across three or more consecutive billing periods, or when a second late payment occurs within six months of a previous one that reached Step 3 (suspended access).

At this point, catching up on the overdue balance isn't enough. We need payment predictability before restoring access, otherwise we're back here next month.

**Step 1: collect the overdue balance.** Access stays suspended until the outstanding invoice is paid. Send the payment link and the invoice PDF from the Stripe invoice page.

**Step 2: require a contract pre-commitment before restoring access.** Move the customer off pay-as-you-go onto a contract with payment upfront. The account's sales contact can size the commitment with the customer to base it on their trailing usage and what's realistic for them.

Make it explicit in your outreach that if we can't agree a pre-commitment, the account will be downgraded to the Free tier and subject to that tier's usage limits.

**Step 3: set a drop dead date.** Once the overdue invoice is paid, give the customer a specific calendar date roughly 4 weeks out to get the contract signed or move to Free. Put the date in writing. If it passes with no commitment, downgrade.

> Restoring access before the contract is signed is a judgement call for the account owner, but set and communicate the drop-dead date at the same time.

RevOps will follow the routine [upfront payment setup](#upfront-payment-setup) so the invoice is sent, credits are applied and the subscription is scheduled correctly.

#### Settlements, write-offs, and recoveries

A customer can offer to pay only part of an overdue or uncollectible balance, or ask for a discount before they pay. Do not agree to a settlement or a partial payment yourself. Ask finance. Finance decides:

- If we accept a settlement or a partial payment on an overdue or uncollectible balance.
- When we write off a balance as uncollectible.
- How we book a payment that we get after a write-off.

If finance accepts a settlement that needs a credit note or a refund, RevOps issues it.

#### Payments outside Stripe

Some customers pay through a platform that is not Stripe, for example [AWS Marketplace](/handbook/growth/sales/selling-via-aws) or Vercel. Finance reconciles these payments against our invoices. If a payment does not show up, ask finance.

### Disputes and chargebacks

A dispute (chargeback) occurs when a customer asks their bank to reverse a charge. While the dispute is open, the card network holds the funds, so we cannot refund the charge through Stripe. This process is handled by Finance.

#### 1. Review the dispute

Before you contact the customer, check:

- The dispute reason and the "respond by" date in Stripe. We must submit evidence before this date, whatever else is happening.
- What the charge was for.
- The customer's PostHog activity: when they signed up, when they subscribed, and how much they have used the product.

Most disputes come from customers who wanted to cancel and went to their bank instead. Some are mistakes, such as the wrong card being added and charged. If it looks like genuine fraud, raise it in #team-billing in Slack.

#### 2. Email the customer

Email all admins on the account. There is no template. Write a custom email that:

- Acknowledges the dispute and explains what the charge was for.
- Points them to our [refund policy](https://posthog.com/handbook/growth/sales/refunds) and says we are generally happy to refund if they withdraw the dispute with their bank.
- Explains that we cannot refund while the dispute is open, because the card network holds the funds.
- Gives them one week to withdraw the dispute.
- Tells them that if they do not, we will contest the dispute, cancel their subscription, and block their access to PostHog.

If they withdraw, process the refund when Stripe shows the dispute as closed. Cancel their subscription, and block their access to PostHog once done.

#### 3. Counter the dispute

If the customer does not respond or does not withdraw within one week, submit evidence in Stripe. If the "respond by" date is sooner than one week, submit evidence before that date.

The evidence must show that the customer signed up, subscribed, and used PostHog, and that we only charged them for what they used. Include:

- Screenshots from Customer.io.
- Our logs that show their product usage.
- The invoice, and the dates they signed up and subscribed.

Stripe sends the evidence to the bank, and the bank makes the decision. This usually takes 1–2 months, and the decision can go either way.

#### 4. Block access

When you counter the dispute:

1. Cancel their subscription in Stripe.
2. Block access to PostHog. In Django admin, set the organization's "Active" field to "No". In the "De-activated reason" field, type an explanation, for example "Access revoked due to a disputed payment." Users see this text in the app, so keep it short and factual.
3. Set `is_blocked_from_subscribing` to `true` in their Stripe customer metadata, so they cannot subscribe again.
4. Email the admins to tell them about these steps.

#### Restoring access

We decide case by case whether to restore access or let the customer subscribe again. About 99% of the time, we do neither. If you think a customer should get an exception, ask billing support and finance.

### India-based customers
- GST: India-based customers are required to provide their GSTIN when signing up. The customer is liable to manage all GST under the Reverse Charge Mechanism.
- 3DS payment failures: Indian banks require 3DS (one time password) for international card payments. The customer is responsible for completing the 3DS step (our billing system sends a couple of reminders) without which the payment will fail.

### Sales tax on invoices

We collect tax on usage invoices. We do not collect tax on prepaid credit invoices. When the customer spends their credits, the usage invoice includes tax, if tax applies.

### Withholding taxes
PostHog Inc is a US incorporated company and a US tax resident and we do not claim benefits under any Double Taxation Avoidance Agreements (DTAA). To support this, we provide:
- Our Tax Residency Certificate
- Our no PE (Permanent Establishment) Certificate
These documents are available in the <PrivateLink url="https://drive.google.com/drive/folders/17GjgGr-vJO_azV2yx4PWHaKO0PgdztLN?usp=sharing">shared Finance drive</PrivateLink>. You can share them with the customer on request.
 
The full invoice amount is due. Our terms say that taxes shall not be deducted from or set off against the fees owed to PostHog.

If a customer withholds tax, we treat it as a short payment. The unpaid balance stays open on the invoice and goes through the [failed/late payments process](#failedlate-payments).


### Stripe Products & Prices

> ⚠️ Product and price modifications are restricted and handled exclusively by the <SmallTeam slug="billing" />. These changes are only made in rare cases and require <SmallTeam slug="billing">billing team</SmallTeam> approval and implementation. Do not attempt to modify products or prices directly - contact the <SmallTeam slug="billing">billing team</SmallTeam> for any pricing-related requests.

Each of our billable Products has an entry in Stripe with each Product having multiple Prices.
We use a billing config file to determine what is shown in the UI and how billing should behave.
We use very limited metadata on some of these prices to allow the Billing Service to appropriately load and offer products to the instances:


![Stripe products](https://res.cloudinary.com/dmukukwp6/image/upload/v1710055416/posthog.com/contents/images/handbook/growth/sales/stripe-products.png)



#### Custom metadata
**On Stripe Products**
* `posthog_product_key`: `posthog_analytics` | `session_replay` | ... -> This allows PostHog to find and map the relevant products. **Important:** There should never be more than 1 Stripe product with the same `posthog_product_key`. The list of keys is defined in the main billing config.

**On Stripe Product Prices**
The following keys are used to manage Startup prices:
* `plan` - Any Startup plan prices must have the `plan` metadata set to `startup` to have their subscription automatically moved to the default (paid) prices. If not, when their subscription ends they will instead be switched to the free plans for all products. 
* `valid_days` -> The number of days a price is valid for, before automatically switching to another plan (the `default` plan unless `move_to_price_id` is set). Useful to create pricing that is only valid for a specific period, e.g. for the startup plans. Note: if more than one price with `valid_days` is added to a subscription, the validity period will be the *shortest* of the two, before resetting all plans to the default ones 
* `move_to_price_id` -> Can be used to specify if the customer needs to be moved to a specific pricing, rather than the default one, at the end of the subscription period.


### Working with pricing

Each Product has multiple prices that can be used in a subscription. Which price is default depends on the billing config file.
The `default` price in Stripe does not affect the actual default price for a product. This is instead defined in the billing config.
In general, if coming from the UI, a customer will subscribe to certain prices depending on the config. There are special prices named `Free` which can be used to give a product for free. These can be added manually and are typically used for Enterprisey customers who pay a flat fee up-front and $0 for the actual usage (which we still want to track but not charge for).

#### Types of billing plans we support
We generally support the following types of billing plans:

- Standard metered
  - This includes usage-based and metered, even if it has custom price tiers or is a special program like the Startup program.
- Metered, but with discount coupon
- Flat first tier, metered after
- Up-front payment, $0 first tier, metered after
- Flat up-front, no metering (renegotiate contract if they go over)

If at all possible, it's best to stay with these types of billing plans because we already support them, and adding extra stuff will increase complexity. If you do need to add a different type of billing plan, chat with the <SmallTeam slug="billing" /> before agreeing to anything with a customer to make sure it's possible!

#### Coupons and Discounts
As much as possible the existing prices should be used in combination with `Coupons` to offer custom deals to customers. Coupons are applied to the _Customer_ in Stripe, not to the customer's subscription. 

1. Visit the customer in the Stripe dashboard.
2. Select Actions -> Apply Coupon.
3. Select the coupon to apply.
4. The UI should soon reflect the change. If you need it to reflect immediately, use the "Sync selected customers with Stripe" action in Django Admin.

When calculating usage limits, discounts are taken into consideration _before_ the limit is calculated. This means that if the customer sets a billing limit of $200 and has a 20% discount, they will get charged $200 for _$250 worth of volume_. 

#### Creating new or bespoke prices

1. Go to the appropriate product in question (**do not create your own Product**)
1. Click "Add another price"
1. **Important**: For metered products (e.g. Product Analytics, Session Replay), set up the price as follows:
    - Select `Recurring`, `Usage-based`, `Per tier`, and `Graduated`.
    - ![image](https://github.com/PostHog/posthog.com/assets/18598166/40bd393e-734e-417a-bea8-bd63f9f62c7d)
    - Under Advanced, set the "Metered usage charge method" to `Most recent usage value during period`. This is crucial as the Billing Service will send the correct number of units (events, recordings, etc) every day, so any errors that caused excess usage to be reported can self-heal with the next reporting cycle.
    - ![image](https://github.com/PostHog/posthog.com/assets/18598166/c71917a8-7bc9-4834-83d6-d38d1de2d4e8)
1. Expand the `additional options` and add a straightforward Price Description like `Custom - {date of creation}`
1. Add the tiers as you see fit
     - If the custom prices are for a product and addons (eg. Product analytics and Group analytics) the tier volumes need to be exactly the same between the two products/prices. If tier 3 for Product analytics is up to 15M and tier 3 for Group analytics is for 16M, you'll get errors from the billing service).
    - If you are making a custom price for just one product (ie. someone is getting special pricing for Product Analytics but will get the normal pricing for Group Analytics), make sure the tiers match up between the main product and the addons.
1. Add custom metadata if needed.

### Plans
> ⚠️ The <SmallTeam slug="billing" /> handles plan modifications, with one exception for [standard-price switches between existing platform packages](#switch-an-existing-platform-package) in Billing admin.

You can find a list of available plans in the billing repo. These are found inside `billing/constants/plans`, divided by folder.
Each plan can have a list of features, and a price.
Features are used to infer which features are available in the product, for a customer on that plan.
Editing a customer's `plans_map` changes feature access in PostHog only.

### Switch an existing platform package

Members of the `Sales/CS/Support` group in Billing admin can switch a customer with one existing platform package and a direct Stripe subscription to Boost, Scale, or Enterprise at the standard price.

1. Open the customer in <PrivateLink url="https://billing.posthog.com/admin/billing/customer/">Billing admin</PrivateLink>. Cancel any active platform trial in **Trials** first.
2. Click **Change platform package** next to **History**. Select the agreed package, then click **Change package**.
3. Confirm the switch in **History**.

Stripe invoices the prorated difference immediately for an upgrade. A downgrade adds a credit to the next invoice.

### Paid features for employee side projects

Employees can get access to paid features (like Boost) on personal or side projects. Ask in #team-billing with your organization ID and someone can set this up. There are two approaches for platform packages:

1. **Special billing-only plan**: Add a plan like `boost-addon-20250602` to the customer's `plans_map` in the billing admin. These plans exist only in the billing system and grant features without a Stripe subscription.

2. **Long trial**: Create a trial that does not auto-convert with a long `expires_at` date. This works well for temporary access or when you want a clear end date.

Side projects on a long trial meet the same [spend caps](/handbook/growth/sales/trials) as a prospect on Replay Vision, Desktop, PostHog AI, and Inbox. They reach them quickly. To lift them, add the organization to the `billing-trial-expanded-free-allocation` feature flag in PostHog. It is an organization group flag, so target it on `organization.$group_key` with the organization ID. That gives the side project ten times each product's free allocation instead of twice it.

The flag only changes what a trial lends where the customer set no limit. If the side project has a spend limit of its own, that limit still governs, so clear it first.

### Updating subscriptions

The <SmallTeam slug="billing">Billing team</SmallTeam> uses these Stripe steps for manual changes such as custom pricing. For standard-price package switches, use the [Billing admin steps](#switch-an-existing-platform-package).

![Stripe subscription update](https://res.cloudinary.com/dmukukwp6/image/upload/v1710055416/posthog.com/contents/images/handbook/growth/sales/stripe-update-subscription.png)

1. Look up the customer on [Stripe dashboard][stripe_dashboard] using their email address or Stripe ID (this can be found in the Billing Service admin under `Customers`).
1. Click on the customer's current subscription.
1. Click on _Update subscription_.
1. Remove the old item from the pricing table and add the new item.
    - Enterprise: Use existing enterprise prices or create new ones.
    - Startup plan: Use existing Startup plan prices.
1. Click on _Update subscription_. Do not schedule the update for a later time. There will be unintended side effects if the changes are not applied immediately.
1. Do not prorate the subscription.
1. The changes should be reflected for the user within a few minutes.

> **NOTE:** Removing a metered product price (events, recordings) and adding a new price will likely reset the usage. This is fine as the Billing Service will update it during the next sync.


### Self-hosted differences

Self-hosted billing is no longer supported except for legacy customers who were using the paid kubernetes deployment.

## Billing for data pipelines

For information about data pipeline pricing and billing, please visit our [pricing page](https://posthog.com/pricing).
