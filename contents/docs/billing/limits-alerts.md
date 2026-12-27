---
title: Billing limits and alerts
---

To help you avoid surprise bills, PostHog enables you to set billing limits for most of our products ([see the exception](#products-without-a-billing-limit)). Setting a billing limit means we will stop ingesting and processing your data so you are not charged over the set limit. Once you exceed the billing limit you set and any [grace period](#grace-period-after-you-reach-a-limit) ends, your additional data is lost forever.

To set a billing limit:

1. Go to your organization's [billing settings](https://app.posthog.com/organization/billing)
2. View the billing limit section at the bottom of the product and click "Set billing limit."
3. Set your dollar limit in the box and press "Save."

The limit must be a whole dollar amount. You can set a limit of $0 to stay inside the free tier. You then pay nothing for that product, and data over the free allotment is dropped once any [grace period](#grace-period-after-you-reach-a-limit) ends.

You’ll need to do this for each of the products. You can also remove limits by following the same process and clicking “Remove limit” instead of "Save."

![billing limit image](https://res.cloudinary.com/dmukukwp6/image/upload/2024_07_12_at_09_47_11_2x_47fdd2e176.png)

## Grace period after you reach a limit

When you reach a billing limit, PostHog may keep ingesting data for a short grace period while you decide whether to raise it. The length depends on your account and the product.

Grace period data is free unless you raise the limit in the same billing period. If you do, it's billed first, up to the new limit. To leave room for new data, set the new limit to your current spend plus your extra budget.

## Billing alerts

When you set billing limits, the owner of the organization will automatically get alert emails when product usage nears the billing limits. These emails are sent at **80%** and **100%** of the limit. These emails are also sent when you reach **80%** and **100%** of the free allotment.

Spike detection complements other billing and usage monitoring features, such as [spike detection](/docs/billing/spike-detection) and [usage dashboards](/templates/posthog-billable-usage).

## Products without a billing limit

[Logs custom retention](/docs/logs/pricing#retention) can't have a billing limit. Your Logs billing limit stops ingestion only. Retention for data you keep is billed on top of the limit, and the 80% and 100% alerts don't cover it.