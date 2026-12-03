---
title: How to capture fewer unwanted events
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
date: 2026-12-03
tags:
  - events
  - apps
  - data management
  - product os
  - product analytics
---

**Estimated reading time:** 5 minutes ☕

For some users, cost is a big concern. Too many events can cause unexpected costs when first trying a developer platform like PostHog. We want to make sure we are providing value to you as a customer, and if that means capturing fewer events, we’ll do it.

For others, PostHog can overwhelm them with events. We try our best to help you avoid this by providing filtering tools for [insights](/docs/product-analytics/insights), [internal users](/tutorials/filter-internal-users), and [privacy](/tutorials/property-filter). We recommend having as much data as possible, because you never know what you need, but if you are feeling overwhelmed, there are solutions.

PostHog provides options to capture fewer events and limit the number of unwanted ones. This can help lower costs and stress for new or overwhelmed users. In this tutorial, we'll explore how to limit the number of unwanted events you capture in PostHog.

## Configuring autocapture

[Autocapture](/docs/product-analytics/autocapture) is a powerful way to capture user behavior and interactions without needing to manually set up events. It captures data you didn't know you need before you realize you need it. This helps you do analysis without waiting days or weeks for manually instrumented events to show up.

The potential challenge for high-traffic apps and sites is too many events being captured.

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

Disabling these options still enables you to use other PostHog features such as `posthog.capture()` calls or feature flags. If limiting unwanted events is what is important for you, disabling autocapture and using capture calls gives you more control over the events you are capturing.

If you'd rather keep autocapture but limit where it runs, set [allow and ignore lists](/docs/product-analytics/autocapture#configuring-interaction-autocapture) for URLs, elements, and CSS selectors. You can also turn autocapture off without a code change by disabling **Enable autocapture for web** in your [autocapture settings](https://us.posthog.com/settings/environment-autocapture).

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

Flags load asynchronously, and `isFeatureEnabled()` returns `undefined` until they do. This means a check that runs straight after `posthog.init()` still captures the event. For events that fire on page load, put the check inside `posthog.onFeatureFlags()`.

Feature flags work well as “kill switches” in situations where you want fewer events. You can collect events from a specific area and then turn the event capture off when you’ve got the data and insights you’re looking for.

## Adding the no capture class

Another way to get fewer events from specific parts of your site is using the `ph-no-capture` class. You can add the class to any element to prevent it from being autocaptured. For example, you could wrap whole sections in a `<div>` with a `ph-no-capture` class, and none of the events in that section would be autocaptured.

```html
<div class="ph-no-capture">
  <button>Clicking me won't get autocaptured</button>
</div>
```

This enables you to prevent autocapture on high-volume or sensitive parts of your website. For example, you could add `ph-no-capture` to your navbar to cut down on navigation click events, while keeping pageviews.

## Drop events transformation

PostHog has [transformations](/docs/data-pipelines/transformations) that modify events before they are ingested. Although it is better not to capture events in the first place, you can use a transformation to drop events you don't want. Dropped events don't count toward your bill.

The first transformation is [Drop events](/docs/data-pipelines/transformations/drop-events). It drops events that match the event names and property filters you choose, such as events from `localhost` or a staging domain.

To set it up, go to [Transformations](https://us.posthog.com/data-management/transformations) in PostHog. Search for **Drop events** and click **+ Create**. Choose the events you want to drop under **Match events**, add property filters to narrow them down, and press **Create & enable**.

You can track how it is working in the transformation's **Metrics** and **Logs** tabs.

> Be sure to test your filters drop the events you expect, because a filter that is too broad can drop large amounts of events. Use the transformation's built-in testing to check which events it would drop before you enable it.

## Downsampling transformation (not recommended)

The second transformation you can use to keep fewer events is [Downsampling](/docs/data-pipelines/transformations/downsampling-plugin). It reduces the number of events your project ingests by a percentage.

To configure it, search for **Downsampling** in **Transformations**, click **+ Create**, set the percentage of events you want to keep, and press **Create & enable**.

![Downsampler app](https://res.cloudinary.com/dmukukwp6/image/upload/v1710055416/posthog.com/contents/images/tutorials/fewer-unwanted-events/downsampler.png)

The problem with downsampling (compared to the other methods covered) is that you have less control over event ingestion. By default, it keeps or drops all the events for each user based on their distinct ID. This keeps each user's funnels intact, but you lose whole users, so your user and event counts no longer match reality.

If you turn on random sampling, it drops a random selection of all events instead. For example, if you have a funnel that goes from pageview to signup to paid, it could drop the signup event breaking a funnel, or worse, it could drop a paid subscription making your customer data inaccurate.

On top of this, you must guess what percentage you need. A percentage of a large number can still be a large number, which might not solve your problem. On the other hand, you could also be downsampling when you don’t need to. Downsampling is an option, but we'd recommend trying the others first.

## Further reading

Hopefully, these options helped you get your event data ingestion and costs in control. From that, you can increase the amount you are capturing again. Here are some recommendations to help you out:

- Not getting enough events? Check out our [event tracking guide](/tutorials/event-tracking-guide).
- Trouble with pageview captures on your single-page app? Check out our [tutorial on how to set it up](/tutorials/single-page-app-pageviews).
- Want to avoid using cookies in your tracking? Follow our [cookieless tracking tutorial](/tutorials/cookieless-tracking).

<NewsletterForm />
