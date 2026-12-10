---
title: How to capture fewer unwanted events
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
date: 2026-12-10
seo:
  metaTitle: How to reduce event volume and lower costs in PostHog
  metaDescription: Capture fewer unwanted events in PostHog. Configure autocapture, skip development traffic, gate events with feature flags, and drop or sample events.
tags:
  - events
  - apps
  - data management
  - product os
  - product analytics
---



For some users, cost is a big concern. Too many events can cause unexpected costs when first trying a developer platform like PostHog. We want to make sure we are providing value to you as a customer, and if that means capturing fewer events, we’ll do it.

For others, PostHog can overwhelm them with events. We try our best to help you avoid this by providing filtering tools for [insights](/docs/product-analytics/insights), [internal users](/tutorials/filter-internal-users), and [privacy](/tutorials/property-filter). We recommend having as much data as possible, because you never know what you need, but being overwhelmed isn't uncommon.

PostHog provides options to capture fewer events and limit the number of unwanted ones. This can help lower costs and stress for new or overwhelmed users. In this tutorial, we'll explore how.

## Finding what creates your events

Before you cut anything, find out which events make up your volume. The [billable usage dashboard template](/templates/posthog-billable-usage) breaks your usage down by event, SDK library, and product. You can ask PostHog AI or run this query in the [SQL editor](https://us.posthog.com/sql) to see your top events and the hosts they come from:

```sql
SELECT event, properties.$host AS host, count() AS events
FROM events
WHERE timestamp > now() - INTERVAL 30 DAY
GROUP BY event, host
ORDER BY events DESC
LIMIT 20
```

A few events usually make up most of the volume. Start with those, and pick the methods below that fit them.

## Configuring autocapture

[Autocapture](/docs/product-analytics/autocapture) is a powerful way to capture user behavior and interactions without needing to manually set up events. It captures data you didn't know you need before you realize you need it. This helps you do analysis without waiting days or weeks for manually instrumented events to show up.

The potential challenge for high-traffic apps and sites is too many events captured.

To counteract this, autocapture is configurable. For example, you can use the frontend JavaScript library without enabling autocapture. Just set `autocapture` to `false` when initializing the library. This disables [**interaction** autocapture](/docs/product-analytics/autocapture#interaction-autocapture) but not [**navigation** autocapture](/docs/product-analytics/autocapture#navigation-and-lifecycle-event-autocapture), so `$pageview` and `$pageleave` events are still captured.

```js
posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  autocapture: false,
  // ... more options
});
```

You can also disable `pageview` and `pageleave` with the `capture_pageview` option and session recordings with `disable_session_recording`. You can find all the [configuration options for our JavaScript library](/docs/libraries/js/config) in our docs.

Disabling these options still enables you to use other PostHog features such as `posthog.capture()` calls or feature flags. If limiting unwanted events is what is important for you, disabling autocapture and using capture calls gives you more control.

If you'd rather keep autocapture but limit where it runs, set [allow and ignore lists](/docs/product-analytics/autocapture#configuring-interaction-autocapture) for URLs, elements, and CSS selectors. You can also turn autocapture off without a code change by disabling **Enable autocapture for web** in your [autocapture settings](https://us.posthog.com/settings/environment-autocapture).

### Adding the no capture class

Another way to get fewer events from specific parts of your site is using the `ph-no-capture` class. You can add the class to any element to prevent it from being autocaptured. For example, you could wrap whole sections in a `<div>` with a `ph-no-capture` class, and none of the events in that section would be autocaptured.

```html
<div class="ph-no-capture">
  <button>Clicking me won't get autocaptured</button>
</div>
```

This enables you to prevent autocapture on high-volume or sensitive parts of your website. For example, you could add `ph-no-capture` to your navbar to cut down on navigation click events, while keeping pageviews.

## Turning off other automatic events

Autocapture isn't the only source of automatic events. The JavaScript SDK can also capture page leaves, heatmap data, dead clicks, web vitals, and much more. If you don't use the features they power, turn them off when you initialize PostHog:

```js
posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  capture_pageleave: false, // $pageleave, used for bounce rate and time on page
  capture_heatmaps: false, // $$heatmap, used for heatmaps
  capture_dead_clicks: false, // $dead_click
  capture_performance: false, // $web_vitals
});
```

Check what each event powers before you turn it off. For example, [web analytics](/docs/web-analytics) uses `$pageleave` to calculate bounce rate.

## Not capturing events in development

Events from `localhost` or a staging site count toward your bill like any other event. To stop the SDK from capturing on those hosts, opt them out by default:

```js
posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  opt_out_capturing_by_default: ["localhost", "127.0.0.1"].includes(
    window.location.hostname
  ),
});
```

Add your own staging hostnames to the list. To filter test data you've already captured out of your insights, see our tutorial on [filtering internal users](/tutorials/filter-internal-users).

## Identifying users only when needed

By default, the JavaScript SDK captures [anonymous events](/docs/data/anonymous-vs-identified-events) until a user has a person profile, for example after you call `identify()`. Anonymous events can be up to 4x cheaper than identified ones, so only identify users when you need to, such as when they sign up or log in.

## Using feature flags

If you’re worried that a specific area of your product may be generating too many events, you can put those events behind feature flags. You can use feature flags instead of changing code to remove events or turn off autocapture. Here are two ways to do so.

First, you can turn off autocapture with a feature flag when the PostHog library loads. Toggling off this feature flag can lower event flow within PostHog without changing the code.

```js
posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  loaded: function (posthog) {
    posthog.onFeatureFlags((_flags) => {
      if (posthog.isFeatureEnabled("disable-autocapture")) {
        posthog.set_config({ autocapture: false });
      }
    });
  },
});
```

Second, you can put events in key areas behind feature flags and turn them off if you reach your limit.

```js
if (!posthog.isFeatureEnabled("disable-event-capture")) {
  posthog.capture("event");
}
```

Flags load asynchronously, and `isFeatureEnabled()` returns `undefined` until they do. This means a check that runs straight after `posthog.init()` still captures the event. For events that fire on page load, put the check inside `posthog.onFeatureFlags()`. This callback runs again each time flags reload, for example after `identify()`, so add a guard to capture the event only once:

```js
let captured = false;
posthog.onFeatureFlags(() => {
  if (captured) return;
  captured = true;
  if (!posthog.isFeatureEnabled("disable-event-capture")) {
    posthog.capture("event");
  }
});
```

Feature flags work well as “kill switches” in situations where you want fewer events. You can collect events from a specific area and then turn the event capture off when you’ve got the data and insights you’re looking for.

## Drop events transformation

PostHog has [transformations](/docs/data-pipelines/transformations) that modify events before they are ingested. Although it is better not to capture events in the first place, you can use a transformation to drop events you don't want. Dropped events don't count toward your bill.

The first transformation is [Drop events](/docs/data-pipelines/transformations/drop-events). It drops events that match the event names and property filters you choose, such as events from `localhost` or a staging domain.

To set it up, go to [Transformations](https://us.posthog.com/data-management/transformations) in PostHog. Search for **Drop events** and click **+ Create**. Choose the events you want to drop under **Match events**, add property filters to narrow them down, and press **Create & enable**.

You can track how it is working in the transformation's **Metrics** and **Logs** tabs.

> Be sure to test your filters drop the events you expect, because a filter that is too broad can drop large amounts of events. Use the transformation's built-in testing to check which events it would drop before you enable it.

## Sampling events in the SDK

If you need some of a noisy event but not all of it, sample it in the browser before it is sent. The JavaScript SDK includes a `sampleByEvent` function for the `before_send` option:

```js
import { sampleByEvent } from "posthog-js/customizations";

posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  // keep half of dead click and web vitals events
  before_send: sampleByEvent(["$dead_click", "$web_vitals"], 0.5),
});
```

Unlike the downsampling transformation below, this only samples the events you name. You can also [sample by distinct ID, session ID, or a custom function](/docs/libraries/js/usage#sampling-events-using-our-provided-customization).

## Downsampling transformation (not recommended)

The second transformation you can use to keep fewer events is [Downsampling](/docs/data-pipelines/transformations/downsampling-plugin). It reduces the number of events your project ingests by a percentage.

To configure it, search for **Downsampling** in **Transformations**, click **+ Create**, set the percentage of events you want to keep, and press **Create & enable**.

![Downsampling transformation configuration](https://res.cloudinary.com/dmukukwp6/image/upload/s5_downsampling_config_light_b6dc79f33d.png)

The problem with downsampling (compared to the other methods covered) is that you have less control over event ingestion. By default, it keeps or drops all the events for each user based on their distinct ID. This keeps each user's funnels intact, but you lose whole users, so your user and event counts no longer match reality.

If you turn on random sampling, it drops a random selection of all events instead. For example, if you have a funnel that goes from pageview to signup to paid, it could drop the signup event breaking a funnel, or worse, it could drop a paid subscription making your customer data inaccurate.

On top of this, you must guess what percentage you need. A percentage of a large number can still be a large number, which might not solve your problem. On the other hand, you could also be downsampling when you don’t need to. Downsampling is an option, but we'd recommend trying the others first.

## Further reading

Hopefully, these options helped you get your event data ingestion and costs in control. From that, you can increase the amount you are capturing again. Here are some recommendations to help you out:

- Want more ways to lower your bill? See our docs on [cutting product analytics costs](/docs/product-analytics/cutting-costs).
- Worried about a surprise bill? Set [billing limits and alerts](/docs/billing/limits-alerts).
- Not getting enough events? Check out our [event tracking guide](/tutorials/event-tracking-guide).
- Trouble with pageview captures on your single-page app? Check out our [tutorial on how to set it up](/tutorials/single-page-app-pageviews).
- Want to avoid using cookies in your tracking? Follow our [cookieless tracking tutorial](/tutorials/cookieless-tracking).

<NewsletterForm />
