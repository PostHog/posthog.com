---
title: How to track performance marketing in PostHog
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
date: 2026-12-18
seo:
  metaTitle: How to track performance marketing with UTMs in PostHog
  metaDescription: Track ad campaigns with UTMs and click IDs in PostHog. Break down traffic and signups by source and campaign, and build a funnel to measure conversion.
tags:
  - funnels
  - insights
  - product analytics
---
 

Performance marketing is paying for ads, attention, and clicks to your site where you try to convert them into users and customers. Companies use channels like Google, Facebook, other social media, ad networks, and sponsorships to do this. 

In this tutorial, we’ll cover how to track your performance marketing campaigns, channels, traffic, and conversion using PostHog's Product Analytics.

## Tracking performance marketing with UTMs

The first step in performance marketing is ensuring proper tracking. To do this, you must add Urchin Tracking Modules (UTM) to your links in each channel. These are pieces of information in your URL with details about where the user came from. They look like `https://posthog.com/tutorials?utm_source=google&utm_medium=cpc`.

PostHog's JavaScript SDK (and snippet) automatically captures UTMs and ad click IDs. These include:
- `utm_source`: traffic source, like Google or Facebook
- `utm_medium`: traffic medium, like social or paid (ad)
- `utm_campaign`: related campaign, like `brand_awareness` or `holiday_sale`
- `utm_content`: content location, like a specific post, button, image
- `utm_term`: search term, like "analytics" or "product analytics"
- `gclid`: Google click ID for tracking data related to [Google Ads](/tutorials/google-ads-reports)
- `fbclid`: Facebook click ID for tracking data related to Facebook Ads
- `msclkid`: Microsoft click ID for tracking data related to Microsoft (Bing) Ads
- Click IDs from other ad platforms, like LinkedIn (`li_fat_id`), TikTok (`ttclid`), Reddit (`rdt_cid`), and X (`twclid`)

See our [UTM segmentation docs](/docs/data/utm-segmentation) for details, including how to capture custom campaign parameters.

Events have these added as properties, and sessions have them as entry properties (like `$entry_utm_source`). Identified users also have them added as person properties (both latest and initial). Many channels allow you to customize your UTMs, and we recommend doing that to get the best data possible.

> **💡 PostHog Tip:** For sponsorships, we create custom URLs like `posthog.com/sponsored` which redirect to URLs with UTMs. This gives us an easy to remember vanity URL and consistent UTM tracking without the need to create dedicated landing pages.

## Tracking traffic from performance marketing

Once you’ve set up UTMs, you can use them to analyze data based on the different sources and channels.

To view pageviews broken down by UTM source, create a trends insight, filter pageviews where `UTM source` is set, and then break down by `UTM source`. This gives you a breakdown of traffic from specific sources. 

![UTM source set](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_utm_source_set_6ec63c2a64.png)

The problem with this is that UTM sources might not be ads you are running. Any site or link can set a UTM source, so you might have sources other than ads.

To fix this, add another filter that explicitly calls out the channels you use. For example, if you run ads on Facebook and LinkedIn, you can set `UTM source` to equal “facebook” or “linkedin.”

![Specific UTMs](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_utm_source_breakdown_8226473132.png)

Even better, use the UTM campaign, content, medium, or check for a specific click ID being set. PostHog captures click IDs like Google `gclid`, Facebook `fbclid`, and Microsoft `msclkid` from the URL. Change your filter from UTM source to campaign (or one of the others) and pick your campaign. 

![UTM campaign filter broken down by UTM source](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_utm_campaign_935ec18752.png)

Doing a combination of these to fit the performance marketing you are doing helps you track the total traffic from individual campaigns.

> **💡 PostHog Tip:** For a quick overview without building insights, the [web analytics dashboard](/docs/web-analytics/dashboard) breaks down visitors by [channel type](/docs/data/channel-type) (like Paid Search or Paid Social), referrer, and UTM.

<MaxCTA question="Which UTM campaigns are driving the most traffic this month?" />

## Tracking signups from performance marketing

Every company has a goal for its performance marketing. For some, it is activation. For others, it is leads. For us at PostHog, it is signups. In this section, feel free to replace the signup event (in our case, action) with the relevant goal (event or action) for you. 

Tracking signups is relatively similar to tracking traffic, we just replace the pageview event with our signup action. 

To filter, you can again use a UTM attribute. If you included it as a property in your signup event, you can use the event property as a filter. If not, you can use a UTM value (or initial UTM value) in person properties. This option is used more because PostHog automatically adds these values to identified persons.

> A person has both initial UTM properties and most recent ones. The initial property is the first UTM value set for a person  – i.e. the first time they ever visited your website. The most recent property is the last UTM value set for a person. Events only have a single UTM property for the most recent value.
>
> By default, PostHog only creates person profiles for identified users. When you call `identify()` (for example, on signup), PostHog sets the initial UTM properties from the user's first visit, but it doesn't backfill the latest ones. See [UTM segmentation](/docs/data/utm-segmentation#capturing-utm-parameters) for details.

In this example, we’ve chosen **Unique users** for the `user signed up` event, filtered for users whose initial UTM source is set, and broken them down by initial UTM source.

![Signup with UTM](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_signup_utm_78fd787676.png)

You can use other UTM filters from the prior section to get the signup numbers (or whatever your goal is) from your performance marketing.

> **💡 PostHog Tip:** We include a “where did you hear about us” field in our signup flow, which is useful for tracking factors like word of mouth growth. This data is captured for analysis in PostHog. Read [this tutorial about setting up surveys in PostHog](/tutorials/survey) for more information.

## Tracking conversion from traffic to signups

Now that we have information on traffic and our key metric (signups), we can also look at the conversion between the two. We want to make sure the traffic we are paying for converts into signups and customers. To do this, we are going to use the funnel insight.

Create a new insight and select the **Funnels** tab. We’ll want our first step to be a pageview with a UTM filter of some sort (like we’ve done before). Use the event's UTM properties here, not initial UTM person properties. By default, visitors who are never identified don't have a person profile, so a person property filter leaves them out and makes conversion look higher than it is. Our second step is a visit to our signup page. Our third, and final, step is our key metric (signups). Altogether, this will look something like this:

![Performance marketing funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_basic_0b90960af4.png)

After creating this funnel, we can change this in a bunch of ways. First, we can break conversion down by our UTM properties to see conversion for different channels, sources, and more.

![Breakdown funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_breakdown_a15b306bdf.png)

> **Note:** The UTM property you break down by decides which campaign gets credit for a conversion. The event's `UTM source` credits the visit that started the funnel. The session's entry UTM source credits the campaign that started the session. A person's initial UTM source is first-touch: it credits the campaign that first brought the user to your site, even if a newer ad brought them back.

Second, we can change the graph type to “Historical trends” to give us a better idea of how our conversion is doing over time.

![Historical trends type funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_type_955fb83182.png)

On top of these, there are lots of settings to tweak your funnel such as “Conversion rate calculation,” “Conversion window limit,” and the date range to match your desired insights.

> **💡 PostHog Tip:** To compare conversions against what you spend, use [Marketing Analytics](/docs/web-analytics/marketing-analytics) (in beta, turn it on in [feature previews](https://app.posthog.com/settings/user-feature-previews#marketing-analytics)). It imports campaign costs, clicks, and impressions from ad platforms like Google Ads, Meta Ads, and LinkedIn Ads, matches them to your conversion goals by `utm_source` and `utm_campaign`, and calculates metrics like cost per conversion.

<MaxCTA question="Create a funnel showing my performance marketing conversion from pageview to signup" />

## What are the benefits of measuring your performance marketing?

PostHog's tools for measuring and analyzing performance marketing help you figure out if it is making a difference in your business, and make changes if not. Here are some recommendations on how you can use them to help make this happen.

- **Compare channels:**  Breaking down by channel enables you to compare and find out which ones are working and which aren’t. This helps improve efficiency and informs future marketing strategy choices.

- **Test new channels:** Without measurement, you won’t know how new channels are doing. This leads to unnecessary waste and inaccurate decisions.

- **Improve existing channels:** Analyzing trends helps you adjust strategies and content in your channels based on what’s currently working.

The ultimate goal of performance marketing is to help you make more money and grow your business. Measuring and tracking performance helps to ensure you’re on the right path toward achieving that goal.

## Further reading

- [Building an AARRR pirate funnel (how and why)](/product-engineers/aarrr-pirate-funnel)
- [How to calculate and lower churn rate](/tutorials/churn-rate)
- [The complete guide to event tracking](/tutorials/event-tracking-guide)

<NewsletterForm />