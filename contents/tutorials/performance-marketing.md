---
title: How to track performance marketing in PostHog
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
date: 2026-12-21
seo:
  metaTitle: How to track performance marketing with UTMs in PostHog
  metaDescription: Track ad campaigns with UTMs and click IDs in PostHog. Break down traffic and signups by campaign, build a conversion funnel, and compare signups against ad spend.
tags:
  - funnels
  - insights
  - product analytics
---
 

Performance marketing is paying for ads, attention, and clicks to your site where you try to convert them into users and customers. Companies use channels like Google, Facebook, other social media, ad networks, and sponsorships to do this. 

In this tutorial, we’ll cover how to track your performance marketing campaigns, channels, traffic, and conversion using PostHog's Product Analytics, and how to compare that conversion against your ad spend with Marketing Analytics.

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

> **Tip:** For sponsorships, we create custom URLs like `posthog.com/sponsored` which redirect to URLs with UTMs. This gives us an easy to remember vanity URL and consistent UTM tracking without the need to create dedicated landing pages.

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

> **Tip:** For a quick overview without building insights, the [web analytics dashboard](/docs/web-analytics/dashboard) breaks down visitors by [channel type](/docs/data/channel-type) (like Paid Search or Paid Social), referrer, and UTM.

<MaxCTA question="Which UTM campaigns are driving the most traffic this month?" />

## Tracking signups from performance marketing

Every company has a goal for its performance marketing like activation or leads. For us at PostHog, it is signups. In this section, feel free to replace the signup event (in our case, action) with the relevant goal for you. 

Tracking signups is relatively similar to tracking traffic, we just replace the pageview event with our signup action. 

To filter, you can again use a UTM attribute. If you included it as a property in your signup event, you can use the event property as a filter. If not, you can use a UTM value (or initial UTM value) in person properties.

> **Note:** A person has both initial UTM properties and most recent ones. The initial property is the first UTM value set for a person  – i.e. the first time they ever visited your website. The most recent property is the last UTM value set for a person. Events only have a single UTM property for the most recent value.
>
> By default, PostHog only creates person profiles for identified users. When you call `identify()` (for example, on signup), PostHog sets the initial UTM properties from the user's first visit, but it doesn't backfill the latest ones. See [UTM segmentation](/docs/data/utm-segmentation#capturing-utm-parameters) for details.

In this example, we’ve chosen **Unique users** for the `user signed up` event, filtered for users whose initial UTM source is set, and broken them down by initial UTM source.

![Signup with UTM](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_signup_utm_78fd787676.png)

You can use other UTM filters from the prior section to get the signup numbers (or whatever your goal is) from your performance marketing.

> **Tip:** We include a “where did you hear about us” field in our signup flow, which is useful for tracking factors like word of mouth growth. This data is captured for analysis in PostHog. Read [this tutorial about setting up surveys in PostHog](/tutorials/survey) for more information.

## Tracking conversion from traffic to signups

Now that we have information on traffic and our key metric (signups), we can also look at the conversion between the two. We want to make sure the traffic we are paying for converts into signups and customers. To do this, we are going to use the funnel insight.

Create a new insight and select the **Funnels** tab. Make the first step a pageview with a UTM filter of some sort (like we’ve done before). Use the event's UTM properties here, not initial UTM person properties. By default, visitors who are never identified don't have a person profile, so a person property filter leaves them out and makes conversion look higher than it is. Our second step is a visit to our signup page. Our third, and final, step is our key metric (signups). Altogether, this will look something like this:

![Performance marketing funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_basic_0b90960af4.png)

After creating this funnel, we can change this in a bunch of ways. First, we can break conversion down by our UTM properties to see conversion for different channels, sources, and more.

![Breakdown funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_breakdown_a15b306bdf.png)

> **Note:** The UTM property you break down by decides which campaign gets credit for a conversion. The event's `UTM source` credits the visit that started the funnel. The session's entry UTM source credits the campaign that started the session. A person's initial UTM source is first-touch: it credits the campaign that first brought the user to your site, even if a newer ad brought them back.

Second, we can change the graph type to “Historical trends” to give us a better idea of how our conversion is doing over time.

![Historical trends type funnel](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_funnel_type_eb4c82d00b.png)

On top of these, there are lots of settings to tweak your funnel such as “Conversion rate calculation,” “Conversion window limit,” and the date range to match your desired insights.

<MaxCTA question="Create a funnel showing my performance marketing conversion from pageview to signup" />

## Tracking ad spend with Marketing Analytics

UTMs tell you which campaigns bring in signups, but not what those signups cost. To find out, you need your ad spend next to your conversions.

Your ad spend gets into PostHog through [data warehouse sources](/docs/data-pipelines/sources). These sync cost, clicks, and impressions from your ad platforms, or from a file you upload. [Marketing Analytics](/docs/web-analytics/marketing-analytics) then joins that data to your PostHog events by `utm_source` and `utm_campaign`, and shows it as cost, conversions, and cost per conversion for each campaign.

Marketing Analytics is in beta, so first turn it on in your [feature previews](https://app.posthog.com/settings/user-feature-previews#marketing-analytics). Then open [Marketing Analytics](https://app.posthog.com/marketing) in PostHog.

### Connecting your ad platforms

PostHog has data warehouse sources for most ad platforms, including [Meta Ads](/docs/data-pipelines/sources/meta-ads), [Google Ads](/docs/data-pipelines/sources/google-ads), [LinkedIn Ads](/docs/data-pipelines/sources/linkedin-ads), [TikTok Ads](/docs/data-pipelines/sources/tiktok-ads), [Reddit Ads](/docs/data-pipelines/sources/reddit-ads), and [Bing Ads](/docs/data-pipelines/sources/bing-ads). PostHog scans your events for UTMs and click IDs, and suggests the platforms you already run ads on at the top of the **Paid ads** tab. Click **Connect** next to one and follow its setup guide. These sources sync your campaign data automatically, and Marketing Analytics maps their columns for you.

![Connect your ad platforms](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_connect_platforms_04460842f1.png)

If a platform doesn't have a source, or you want to try Marketing Analytics with data you already have, you can [upload a file](/docs/data-pipelines/sources/file-upload) instead. Export your ad spend as a CSV with one row per campaign per day:

```csv
date,source,campaign,cost,clicks,impressions,currency
2026-12-08,meta,holiday_sale,28.24,28,2443,USD
2026-12-08,google,brand_awareness,78.27,37,895,USD
2026-12-08,linkedin,holiday_sale,62.45,10,1684,USD
```

Go to [Sources](https://app.posthog.com/data-management/sources), click **New source**, and choose **File upload**. Set **File format** to **CSV**, upload your file, enter a **Table name** like `ad_spend`, and click **Upload and create table**. Then go to the [Marketing Analytics settings](https://app.posthog.com/settings/project-marketing-analytics), click the **Map columns** (pencil) icon next to your table, and map your columns. **Campaign**, **Cost**, **Date**, `Id`, and **Source** are required. If you don't have a separate campaign ID, map your campaign column to `Id` too.

![Map columns](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_map_columns_5dcc62d52d.png)

Your `source` and `campaign` values need to match your UTMs or your spend won't line up with your conversions. Use the platform name in the `source` column like `meta`, `google`, or `linkedin`. Marketing Analytics groups `utm_source` values like `facebook` and `instagram` under `meta`, so a file that says `facebook` won't match them. For ad platform sources, you can match other UTM names with [custom source mappings](/docs/web-analytics/marketing-analytics#custom-source-mappings) and [UTM campaign mappings](/docs/web-analytics/marketing-analytics#utm-campaign-manual-mappings).

### Adding a conversion goal

Next, tell Marketing Analytics what counts as a conversion. In the [Marketing Analytics settings](https://app.posthog.com/settings/project-marketing-analytics), under **Conversion goals**, name your goal (like "Signups"), select your signup event, and click **Add conversion goal**.

![Conversion goal](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_conversion_goal_292cda0cf0.png)

For an event goal, PostHog credits each conversion to a campaign using the `utm_campaign` and `utm_source` of the user's visits. You can change how far back it looks and how it splits credit between touchpoints (first touch, last touch, linear, and more) under **Attribution settings**.

### Reading the dashboard

With a source and a conversion goal set up, the **Paid ads** tab shows your total cost, clicks, impressions, conversions, and cost per conversion, along with cost over time by ad platform. The conversion metrics use your goal's name, like "Signups" and "Cost Per Signups".

![Marketing Analytics dashboard](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_dashboard_433beb27aa.png)

Below that, the campaign table shows cost, clicks, click-through rate (CTR), and your goal's conversions for each campaign and source. Reported conversions** are the conversions your ad platform reports itself. 

This is where you compare what you pay for each signup. In our example, the Meta `holiday_sale` campaign brought in 32 signups for $424 (about $13 each), while the LinkedIn `holiday_sale` campaign cost about $1,000 for 17 signups (about $60 each).

![Campaign performance table](https://res.cloudinary.com/dmukukwp6/image/upload/performance_marketing_campaign_table_dc65e16ef3.png)

Some rows have conversions but $0 cost. This means one of two things: you don't pay for that traffic (like the `december_digest` newsletter campaign in our example), or PostHog has no ad spend that matches the campaign's UTMs (like LinkedIn `brand_awareness`, which isn't in our ad spend file). If a paid campaign has $0 cost, check that its `utm_source` and `utm_campaign` match the `source` and `campaign` values in your ad data.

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