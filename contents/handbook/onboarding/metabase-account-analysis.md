---
title: "Metabase account analysis playbook"
sidebar: Handbook
showTitle: true
---

> **Note:** The same breakdown is now also a dashboard in PostHog, <PrivateLink url="https://us.posthog.com/project/2/dashboard/2422017">Customer usage breakdown</PrivateLink>. Open it from the **Usage dashboard** property on the account in Customer Analytics, which picks the US or EU copy by the organization's region and fills in the organization and its projects for you. It has the charts described under "What to pay attention to" below, plus data Metabase doesn't have, like member activity and who changed billing limits. What to look for in each chart still applies there, but the screenshots on this page show Metabase. The last two sections, on the Metabase billing breakdown and on operational billing actions, haven't changed.

### Summary

Metabase dashboards mirror a customer’s PostHog usage so we can diagnose billing, implementation quality, and quick-win optimizations. For audio and video learners:

- <PrivateLink url="https://app.buildbetter.app/call/314774">Metabase overview recording</PrivateLink>

On an account in Customer Analytics, the **Metabase url** property opens the Metabase dashboard for that account. Some accounts also have **Metabase url (onboarding)**, which opens the same dashboard filtered to all of the organization's projects.

There are two Metabase instances, US and EU, that correspond with the PostHog instance that the customer is on. There might be some visual differences, but accessible data should be roughly the same:

![Metabase Customer Usage Dashboard Example](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/2_Customer_Usage_Breakdown_in_Metabase_039d72940c.png)


### What to pay attention to


#### 1. Billing history

Here you can see an overview of the billing: past bills that went through, bills that were covered with the usage of credits, refunds, and future forecast:

![Billing history and credits as seen in Metabase](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/3_Billing_history_and_credits_in_metabase_24a4dfc362.png)

Looking at credits can be especially relevant for Startup or YC Plan customers (that usually use credits or might run out of credits and also display a forecasted MRR). If we ever issued one-off credits (e.g. for spikes), their usage will also be similarly displayed here.

Refunds are also visible with a red bar:

![Refunds as they would appear in Metabase](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/5_Refunded_amount_as_shown_in_metabase_0ae83dc8c8.png)

The account in Customer Analytics has its own forecast of this month's MRR in the **Forecasted MRR** property. If you're interested in how much has been incurred so far, check the invoice in Stripe, which you can open from the account's **Stripe url** property.


#### 2. Forecasted bill breakdown by product (all projects)
This is where you can quickly see what constitutes the majority of the bill and what can be a lever to reduce customers' spending. It's the best place to start the conversation around the value they take from PostHog.

![Metabase billing circle](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/6_Metabase_billing_circle_8fedb0c61f.png)

Check the highest % to see if we can share some recommendations on how to reduce the spend, see if it’s not caused by improper implementation, and pay attention to whether the user is not billed for the add-ons that they don’t use in practice (e.g., Groups, data pipeline).


#### 3. Billing limits
The default limit for the data warehouse is $500, and $150 for PostHog AI, so that’s something you may see quite often. Seeing other billing limits added might be an indication that someone could benefit from a more long-term solution and a cost-cutting strategy, as once the limit is hit, the data is not ingested anymore and is lost forever. Billing limits are just a temporary patch, but not a solid solution.

![Metabse billing limits](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/7_Metabase_billing_limits_6755b78beb.png)

#### 4. Projects for the organization
This is where you can see whether any Session Replay controls have been implemented (minimum duration, sampling, feature flags). Any URL/event triggers won't be visible here.

If controls are missing but usage is high, recommend applying them before scaling replay usage. Most users should at least have minimum session duration enabled as most < 2 second recordings are not valuable but still racks up usage and billing.

![Metabse session replay controls](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/7_Metabse_session_replay_controls_485e85aec1.png)

Session replay controls must be added for each project separately.

#### 5. Org membership permission level

We use `all_admins_owners` to send our outreach emails on the <SmallTeam slug="scaled-customer-success">Scaled Customer Success team</SmallTeam>. You can copy all of them for your first email, and if the list gets too long, you can compare it with the **Admins by activity** property on the account in Customer Analytics, which lists the admins and owners with the most active over the last 30 days first, to see who might see your email. After a while, if you haven't heard back, next time you can experiment with emailing recently active users as well, from the **Power users by activity** property (the account's five most active users over the last 30 days).

![Metabase admin owner member emails](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/9_Metabase_admin_and_owner_emails_a97b599cef.png)

#### 6. Key event volume (all projects)
The heart of our analysis. You can see the % of the most used event types. You can see whether they’re using Autocapture, custom events, or when they have an unusual spike in $pageleave events. If you see a high ratio of autocapture events, but 0 Actions in the “Actions (by type)” graph, you can assume that they may not take enough value from it.

![Metabse key event volume for all projects](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/10_Metabase_key_event_volume_63a8d915dc.png)


#### 7. Total event counts (all projects)

A supplementary chart to the “Key event volume”. Both should be reviewed together. The area chart shows the most used events, and potential unexpected spikes. Events marked by the $ sign are the default PostHog events.

![Metabse total event counts for all projects](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/11_Metabsae_total_event_counts_7af33bf810.png)

This graph corresponds with “<PrivateLink url="https://us.posthog.com/project/2/insights/SQwq1F4U?dashboard=366120&variables_override=%7B%7D">Billable usage insight</PrivateLink>” insight within the “My PostHog billable usage” [dashboard template](https://posthog.com/templates/posthog-billable-usage). It’s a good idea to show it to users, so that they can keep an eye on their usage and decide if everything they see there is needed for their tracking.

#### 8. Event ratios per person or session (implementation error check)

If you see an unnatural spike in $set or $identify events in the two previous charts, here you can see whether their implementation is correct. Usually, 1-3 calls per session are alright, and things may get tricky if it’s more than 4. If they are using group analytics, pay attention to the `groupidentify` calls per session as well. Feature flag calls per session can also help indicate further troubleshooting may be needed if it's too high:

![Metabse event ratio checks for implementation errors](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/12_Metabse_event_ratios_a16d6db9cf.png)


#### 9. Hog Destinations
If they pay for [data pipelines](https://posthog.com/docs/data-pipelines) but have no active destinations, flag the mismatch and suggest enabling or removing the add-on. Newer accounts pay by usage (rather than the add-on), so keep an eye out for that as well.

![Hog destinations, batch exports, data warehouse syncs](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/13_Metabase_hog_batch_warehouse_06e8238ce9.png)

You should also check whether they are using batch exports or [data warehouse](https://posthog.com/docs/data-warehouse/cutting-costs) syncs.

### Billing Deep Dive dashboard

Open it from the **Billing deep dive (onboarding)** property on the account in Customer Analytics. The link is already filtered to that organization. It always opens in the US Metabase instance, for EU organizations too. Not every account has this property.

This dashboard is extremely helpful to dive deeper into the usage of Feature Flags and Session Replay, which is not that clear and easily accessible in the default Metabase dashboard. It gives you more insight into mobile vs. standard web reply, or decide vs. local evaluation requests for feature flags.

It’s really handy when you want to investigate a spike in usage (e.g., due to an error in the implementation) and for how long it lasted. Some users struggling with their config may ask you about it specifically.

Pick the appropriate feature from the Category dropdown, update the filter, and adjust the period.

Here, for example, you can see an error in the implementation of the Feature Flags local evaluation, how it compares to Feature Flags in the front-end, and when the problem has been resolved:

![Metabase billing deep dive dashboard example](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/15_Metabase_billing_deep_dive_example_6e669be134.png)

The breakdown by “product x team_id” helps understand the usage per project (by project ID). It's a very popular feature request that the <SmallTeam slug="billing">Billing team</SmallTeam> is working on so that it can also be accessible within PostHog.

![Metabase billing deep dive usage per project](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/16_Metabase_billing_deep_dive_usage_per_project_363939fdb4.png)

### Operational billing actions

#### Re-authenticate the billing admin
Connect to Tailscale and go to <PrivateLink url="https://billing.posthog.com/admin/">billing.posthog.com/admin</PrivateLink>. It redirects to the billing admin on our tailnet, which sends you to the Google login if your session has expired. Sign in with your PostHog Gmail.

#### Adding credits
Watch this video: <PrivateLink url="https://www.loom.com/share/d60dcd23c0e547ed972efe95554bc565">How to add credits (Loom)</PrivateLink>

![Adding credits in the billing admin](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/17_Adding_credits_in_billing_admin_99ffb89391.png)

In the billing admin portal, click “Add” next to Credits, search by Organization ID, set amount and reason, and leave an internal note.

Credits now fund the Stripe balance; legacy “credits expire” fields may still appear. Notify Billing if credits do not stick.

After adding the credits, return to Stripe to ensure the changes were applied correctly.



#### Rectifying a failed invoice
Watch this video <PrivateLink url="https://www.loom.com/share/9b79a7d8af5c4ef8b9dc6868a8d61837?sid=02debdf4-bdf3-4eb6-b3ef-f92fd1a6c707">Issuing a credit note (Loom)</PrivateLink>

Sometimes, you may notice that a customer has deliberately not paid their invoice due to an unexpected spike in product usage or because the bill exceeded their planned budget. In some cases, they haven’t reached out to us for help before the bill was renewed.

In these situations, we're here to help them sort out their usage and billing. However, it's no longer possible to simply add credits—we now need to adjust the already-issued invoice directly in Stripe.

This can be done using credit notes, which allow you to either compensate the full amount or offer a pro-rated relief. Please ensure you have the appropriate Stripe permissions; otherwise, you may not be able to access this option:

- Access the invoice in Stripe.
- Look for the “Issue a credit note” option.
- Select a reason and add an internal note explaining the context.
- Check the items to credit. If you’re compensating the full amount, all items should be selected. If you're addressing a specific issue—such as an unexpected spike in usage—select only the relevant line items to discount that specific amount.

After saving the changes, you should see on the main invoice page that the invoice is marked as “Canceled”, and that the credit note has been sent to the user.

![Stripe failed invoices and issuing credit notes in lieu of a refund](https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/18_Stripe_failed_invoices_and_billing_23e6d6157e.png)

As a best practice, always engage with the user first to understand their specific situation. This allows them to confirm whether an unexpected event occurred on their end, rather than us proactively rectifying failed invoices. The reason for this is that the customer may churn, and in that case, the invoice might be considered uncollectible rather than refunded.

Lastly, always add a note in Stripe to explain why credits are being issued.
