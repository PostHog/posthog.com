---
title: How to track scroll depth
date: 2026-12-10
seo:
  metaTitle: How to track scroll depth in Next.js with PostHog
  metaDescription: Track how far users scroll on each page with PostHog. Use built-in scroll depth properties in Next.js and build insights for average and full-page scroll depth.
author:
  - ian-vanagas
showTitle: true
sidebar: Docs
tags:
  - configuration
  - insights
  - product analytics
---
    
You can waste a lot of effort on parts of pages people never see. While [session replay](/tutorials/explore-insights-session-recordings) is great for understanding individual sessions, an aggregate understanding of how much of a page is viewed is valuable too. This is where tracking scroll depth can be helpful. 

In this tutorial, we go over the different ways of measuring scroll depth, how PostHog captures them automatically, and how to create insights with the data captured.

## Setup

To showcase all this, first create a [Next.js app](/docs/libraries/next-js). Run the command below. The `--js` flag uses JavaScript and the recommended defaults for everything else, including the app router.

```bash
npx create-next-app@latest scroll-depth --js
```

Once created, create a `big` folder in the `app` folder and add a `page.js` file to it. It contains a long page that you can scroll through.

```js
// app/big/page.js
import Link from "next/link";

export default function Big() {
  const divStyle = {
    height: "500px",
    backgroundColor: "blanchedalmond",
    marginBottom: "50px"
  }

  return (
    <>
      <h1>Big page</h1>
      <div style={divStyle}>First</div>
      <div style={divStyle}>Second</div>
      <div style={divStyle}>Third</div>
      <div style={divStyle}>Fourth</div>
      <Link href="/">Go Home</Link>
    </>
  )
}
```

Next, add PostHog. Go into your `scroll-depth` folder and install `posthog-js`:

```bash
cd scroll-depth
npm install posthog-js
```

Add your project token and host (from your [project settings](https://app.posthog.com/project/settings)) to a `.env.local` file in the root of your project:

```shell file=.env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
```

Then create an `instrumentation-client.js` file in the root of your project (Next.js 15.3 or later) and initialize PostHog in it:

```js
// instrumentation-client.js
import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: '<ph_posthog_js_defaults>',
})
```

This is all we need for scroll depth tracking.

## Measuring scroll depth

There are multiple ways to measure scroll depth:

1. **Depth in pixels.** To measure this, add the `window.innerHeight` and the `window.scrollY`. This isn’t always accurate because pages and viewports can vary in size. Two users might have different-sized viewports causing the same pixel scroll depth to be a different experience.
 
2. **Depth in percentage.** To measure this, take the pixel depth (`window.innerHeight + window.scrollY`) and divide it by the `document.documentElement.scrollHeight`. This is a better metric to use because it captures the relative depth of the scroll. Getting 50% down a page is roughly equal to getting through 50% of the page’s content.
 
3. **Scrolled at all** or **scrolled to the bottom of the page**. To calculate these, check if the scroll position is more than 0, or if the depth percentage is equal to 1. For many sites, this might not be relevant, but it does provide an easy point to say someone started or completed a page. If a page "ends" earlier than the bottom, you can also set up a trigger at that point.

## How PostHog captures scroll depth

You don't need to write code to calculate these. Once you initialize PostHog, it tracks how far users scroll on each page. When they leave the page, it adds the results to the next `$pageview` or `$pageleave` event as properties that start with `$prev_pageview_`:

| Property | What it measures |
| --- | --- |
| `$prev_pageview_pathname` | The page the scroll depth is for. |
| `$prev_pageview_max_content` | Maximum depth in pixels: the viewport height plus the furthest the user scrolled. |
| `$prev_pageview_max_content_percentage` | Maximum depth in percentage, from 0 to 1. 1 when the user reached the bottom of the page. Always 1 on a page that fits  the viewport. |
| `$prev_pageview_max_scroll` | How far the user scrolled in pixels, without the viewport height. 0 when the user didn't scroll at all. |
| `$prev_pageview_max_scroll_percentage` | How far the user scrolled as a percentage of how far they could scroll, from 0 to 1. |
| `$prev_pageview_last_content`, `$prev_pageview_last_content_percentage`, `$prev_pageview_last_scroll`, `$prev_pageview_last_scroll_percentage` | The same depths at the moment the user left the page, instead of the maximum. |

These properties describe the page the user just left, so they're on the event that comes after it:

- **On page change.** When a user navigates in a single-page app like our Next.js app, PostHog captures a `$pageview` for the new page. That `$pageview` includes the scroll depth of the page before it.
- **On page leave.** When a user closes the tab, leaves your site, or loads a new page with a full page load, PostHog captures a `$pageleave` event with the scroll depth of the page they left.

To see this, run `npm run dev`, go to `http://localhost:3000/big`, scroll to the bottom, and click **Go Home**. In the [Activity tab](https://app.posthog.com/activity/explore) in PostHog, the newest `$pageview` has a `$prev_pageview_pathname` of `/big` and a `$prev_pageview_max_content_percentage` of 1.

![Pageview events with scroll depth properties for the big page](https://res.cloudinary.com/dmukukwp6/image/upload/scroll_depth_pageview_c7f9b9f4cd.png)

Scroll depth works with the default PostHog config. If you don't get these properties, check that your `posthog.init` call doesn't set `disable_scroll_properties: true`, `capture_pageleave: false`, or `capture_pageview: false` (which also turns off `$pageleave` events).

If your page scrolls inside an element instead of the window, every page reports a scroll depth of 1. To fix this, set `scroll_root_selector` to a CSS selector for that element, such as `scroll_root_selector: 'main'`.

Scroll depth also has a few limits:

- Content that loads after a user scrolls, like an infinite feed, lowers the depth they reached.
- When a session ends from inactivity, PostHog drops the scroll depth of the page the user was on.
- PostHog captures a new `$pageview` only when the path changes, so an app that routes with URL hashes (`/#/about`) counts all its pages as one.

## Creating scroll depth insights

Now that we are capturing scroll depth, we can use PostHog to analyze it. Because scroll depth can be on either a `$pageview` or a `$pageleave` event, these insights use the **All events** series with a filter for events that have scroll depth.

First, create an insight for the average scroll depth. To do this, create a new [trends insight](https://app.posthog.com/insights/new), choose **All events**, and add a filter where **Previous pageview pathname** (`$prev_pageview_pathname`) is set. Then change **Total count** to **Property value average** and select **Previous pageview max content percentage** (`$prev_pageview_max_content_percentage`) as your property.

![PostHog trends insight showing the average of previous pageview max content percentage for all events](https://res.cloudinary.com/dmukukwp6/image/upload/scroll_depth_average_40b8d2933d.png)

Second, break this down by **Previous pageview pathname** to see the average scroll depth on different pages. Alternatively, you could filter by **Previous pageview pathname** to get the average scroll depth for a specific page.

![PostHog trends insight showing average scroll depth broken down by previous pageview pathname](https://res.cloudinary.com/dmukukwp6/image/upload/scroll_depth_breakdown_d2fa8e688c.png)

Third, create an insight to figure out what percentage of pageviews for a specific page made it to the bottom. 

To do this, create a new trends insight with two **All events** series, both filtered to where **Previous pageview pathname** equals the page you want, in our case `/big`. Leave both series as **Total count**. On the second series, add a filter where **Previous pageview max content percentage** equals 1. You can also do this for scrolling at all (where **Previous pageview max scroll** is greater than 0). Once done, turn on **Formula mode** and enter `B / A` to divide the views that reached the bottom by all views.

![PostHog trends insight with a B / A formula showing the share of big page views that reached the bottom](https://res.cloudinary.com/dmukukwp6/image/upload/scroll_depth_formula_0a31accccc.png)

Once you’ve done this, you have scroll depth tracked and basic insights to analyze your pages. You can continue using the different properties PostHog captures to figure out which pages are fully viewed, and which aren't. To see where on a page users stop scrolling, you can also use the scrollmap in [heatmaps](/docs/toolbar/heatmaps).

## Further reading

- [How to set up a React app heatmap](/tutorials/react-heatmap)
- [How to use session recordings to improve your support experience](/tutorials/session-recordings-for-support)
- [How to use session recordings to get a deeper understanding of user behavior](/tutorials/explore-insights-session-recordings)

<NewsletterForm />