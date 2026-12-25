---
title: How to improve web app performance using session replay and web vitals
sidebar: Docs
showTitle: true
author:
  - lior-neu-ner
date: 2026-12-23
seo:
  metaTitle: How to find and fix slow page loads with session replay
  metaDescription: Find slow pages with web vitals, then use PostHog session replay's network waterfall to see which images, scripts, and requests to fix first.
featuredTutorial: true
tags:
  - session replay
---

Waiting for slow web apps is like watching paint dry. It's the bane of productivity, the destroyer of efficiency, and a leading cause of [customer churn](/product-engineers/churn-rate-vs-retention-rate).

In this tutorial, we'll show you:
  * The key metrics for measuring page load speed
  * How to find the slow pages and sessions in your app
  * How to identify opportunities to improve performance using PostHog's [session replays](/docs/session-replay)
  * A cheat sheet to help you prioritize the most important areas to focus on.

## Setting up performance monitoring

First, [install PostHog](/docs/session-replay/installation) if you haven't already. Then turn on these settings:

- **Record user sessions** and **Capture network requests** in your [session replay settings](https://app.posthog.com/settings/project-replay). These record the session and the timing of each request.
- **Enable web vitals autocapture** in your [autocapture settings](https://app.posthog.com/settings/project-autocapture#web-vitals-autocapture). This adds First Contentful Paint and the [Core Web Vitals](/docs/web-analytics/web-vitals) to your replays.

> **Note:** Session replay doesn't [record network requests on `localhost`](/docs/session-replay/network-recording#recording-from-localhost). To see them, use a deployed version of your app.

### Find a slow session

Start with a page you know is slow. The [web vitals tab](https://app.posthog.com/web/web-vitals) in web analytics groups your pages into good, needs improvements, and poor for each metric.

Next, go to [session replay](https://app.posthog.com/replay/home) and filter for sessions that had a slow page load. To do this, add the **Web vitals** event to your filters, then add a property filter to it where **Web vitals LCP value** is greater than `4000` milliseconds. You can also filter by **Path name** to get a specific page.

### Open the network waterfall

Open a recording, click **Dev mode** at the top right of the player, and then go to the **Network** tab. If you opened the recording on its own page, click **Activity** and then **Network waterfall** instead.

![The session replay player in Dev mode, with the Network tab open next to the recording](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_player_network_tab_350980707b.png)

Here you'll see all the network requests that are made during the page load and user session, as well as how long they took. Use the arrows at the top to move between page loads.

Under **Page score**, you'll see the time taken for First Contentful Paint (FCP), DOM Interactive, and Page Loaded, along with the Core Web Vitals captured for that page. PostHog colors each one green, yellow, or red depending on how good it is.

> **Note:** The page score only shows metrics that PostHog can match to that page load. INP is often missing because it's sent as the user leaves the page. If a metric isn't there, look for the **Web vitals** events in the **Inspector** tab.

![The page score in the Network tab, showing DOM Interactive, FCP, Page Loaded, and LCP for a page](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_page_score_5e57530eb6.png)

Next, we'll go through what each one of these metrics means and how to improve them.

## 1. First Contentful Paint
[First Contentful Paint](https://developer.mozilla.org/en-US/docs/Glossary/First_contentful_paint) (FCP) measures the time from when the page starts loading to when any element of the page's content is rendered on the screen. Note that it does not measure the time it takes the entire page to load.

![FCP happens in the second frame, as that's when the first text and image elements are rendered to the screen.](https://res.cloudinary.com/dmukukwp6/image/upload/v1713253350/posthog.com/contents/blog/fcp-timeline.png)
<Caption>FCP happens in the second frame, as that's when the first text and image elements are rendered to the screen. [Source](https://web.dev/articles/fcp)</Caption>


[According to the Chrome team](https://web.dev/articles/fcp), a good FCP time is 1.8 seconds or less while anything above 3 seconds is considered poor. 

Factors that can affect FCP are:
* Page size and complexity
* Server response time ([Time to First Byte](https://web.dev/articles/ttfb)) 
* JavaScript and other client-side scripts, particularly if they are resource-intensive and take a long time to execute.
* Caching, since it can reduce the time it takes to download and render resources.
*  Network latency

## 2. DOM Interactive
[DOM Interactive](https://developer.mozilla.org/en-US/docs/Web/API/Document/readyState) means that all HTML content on the page has been downloaded and parsed, and is ready to be manipulated by JavaScript code, but sub-resources such as deferred scripts, images, stylesheets, and frames may still be loading. 

DOM Interactive can happen before or after FCP, because browsers can render the start of a page before they finish parsing the rest of it. It happens once per page load. Later changes to the DOM, such as client-side navigation in a single-page app, don't trigger it again.

Factors affecting DOM Interactive are:

* Page size and complexity. The larger and more complex a page is, the longer it takes for the browser to parse and process the HTML content, leading to a slower DOM Interactive time.

* Number and size of script. The more scripts a page has and the larger their size, the longer it takes for the browser to download and execute them, which can delay DOM Interactive. Scripts with the `defer` attribute don't delay it.

* Server response time. Slow server response times can delay the delivery of the page's resources, including the HTML content, leading to slower DOM Interactive times.

* Third-party scripts.

* Network latency.

## 3. Page Loaded
The whole page has [loaded](https://developer.mozilla.org/en-US/docs/Web/API/Window/load_event), including all dependent resources such as stylesheets, scripts, and images. 

It doesn't include data your app requests with `fetch` or `XMLHttpRequest`. If your app renders its content from an API, Page Loaded can look fast while the user is still looking at a loading spinner.

There is no industry benchmark for what is a good time for Page Loaded. PostHog treats under 3.8 seconds as good and 7.3 seconds or more as slow, for both Page Loaded and DOM Interactive.

## 4. Core Web Vitals
The first three metrics tell you how a page loads. Google's [Core Web Vitals](https://web.dev/articles/vitals) tell you how that feels to the user:

| Metric | What it measures | Good | Poor |
|--------|--------|--------|--------|
| [Largest Contentful Paint](https://web.dev/articles/lcp) (LCP) | When the largest image or text block is rendered, which is usually the main content | 2.5 seconds or less | Over 4 seconds |
| [Interaction to Next Paint](https://web.dev/articles/inp) (INP) | How quickly the page responds to clicks, taps, and key presses | 200 milliseconds or less | Over 500 milliseconds |
| [Cumulative Layout Shift](https://web.dev/articles/cls) (CLS) | How much the layout moves around unexpectedly | 0.1 or less | Over 0.25 |

INP and CLS depend more on your code than on the network, so the cheat sheet below doesn't cover them. To improve INP, break up long-running JavaScript, especially in click and input handlers. To improve CLS, set a `width` and `height` on images, and reserve space for content that loads later.

### Find the element causing a poor score

PostHog also captures which element is behind each LCP and INP score, as long as you use version 1.419.0 or later of `posthog-js`. To see which elements are slowing down your pages, run a query in the [SQL editor](https://app.posthog.com/sql).

This one lists the elements behind every LCP over 2.5 seconds, along with the file they were waiting for:

```sql
SELECT
    properties.$pathname AS path,
    properties.$web_vitals_LCP_event.attribution.target AS element,
    properties.$web_vitals_LCP_event.attribution.url AS resource,
    count() AS events,
    round(quantile(0.9)(toFloat(properties.$web_vitals_LCP_value))) AS p90_ms
FROM events
WHERE event = '$web_vitals'
    AND toFloat(properties.$web_vitals_LCP_value) > 2500
    AND timestamp > now() - INTERVAL 7 DAY
GROUP BY path, element, resource
ORDER BY events DESC
```

For example, this might show you that `/products` is slow because of `hero-banner.png`. If `resource` is empty, the element is usually text, so look for scripts or CSS that block rendering instead.

This one lists the elements that people clicked, tapped, or typed in when INP was over 200 milliseconds:

```sql
SELECT
    properties.$pathname AS path,
    properties.$web_vitals_INP_event.attribution.interactionTarget AS element,
    count() AS events,
    round(quantile(0.9)(toFloat(properties.$web_vitals_INP_value))) AS p90_ms,
    round(avg(toFloat(properties.$web_vitals_INP_event.attribution.processingDuration))) AS processing_ms
FROM events
WHERE event = '$web_vitals'
    AND toFloat(properties.$web_vitals_INP_value) > 200
    AND timestamp > now() - INTERVAL 7 DAY
GROUP BY path, element
ORDER BY events DESC
```

If `processing_ms` makes up most of the INP, the code that runs on that interaction is the problem.

## So what's more important?
All of them are important for a good user experience! However, you may decide to focus on a specific metric depending on your goal. For example:

- For a B2B SaaS app that involves complex workflows, interactivity and responsiveness are essential to use the application effectively. In this case, INP should be prioritized.

- For content-heavy websites like blogs, FCP and LCP should be prioritized as they determine the time it takes for readers to see the content, which can impact their initial impression and the likelihood they'll continue reading.

- For a site whose main goal is to attract SEO traffic, prioritize LCP, INP, and CLS, since [Google's ranking systems use Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals). If you're looking to improve your [PageSpeed Insights performance score](https://pagespeed.web.dev/), [Total Blocking Time](https://web.dev/articles/tbt) has the [highest weighting](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring), followed by LCP and CLS.

- For an e-commerce site with a checkout form with many input fields and complex validation, a high INP means that the form is slow to respond to user input.
 
- For a personal finance app, DOM Interactive shows how quickly the page structure is ready. However, it doesn't tell you when users see their charts and graphs, since these usually depend on data from an API. LCP doesn't either, as it ignores charts drawn with `<canvas>` or SVG shapes. Instead, [capture a custom event](/docs/product-analytics/capture-events) with the time taken when your charts finish rendering.

## Optimization cheat sheet
If you're looking to improve any of the above metrics, here is a handy cheat sheet for where to look for opportunities. Each value in the table indicates how likely the metrics are to be affected.

| What?   | First Contentful Paint  | DOM Interactive | Page Loaded | Largest Contentful Paint |
|--------|--------|--------|--------|--------|
| Page Size   | 🟢 High  | 🟢 High   | 🟢 High | 🟢 High |
| Server Response Time   | 🟢 High  | 🟢 High | 🟢 High | 🟢 High |
| Network Latency   | 🟢 High  | 🟢 High | 🟢 High | 🟢 High |
| Downloading JavaScript  | 🟡 Medium (only if it blocks rendering) | 🟡 Medium (not if it uses `defer` or `async`) | 🟢 High | 🟡 Medium (only if it blocks or renders the main content) |
| Executing JavaScript  | 🟡 Medium (only if it runs before the first render) | 🟡 Medium (not if it uses `defer`) | 🟢 High | 🟡 Medium (only if it runs before the main content renders) |
| API Requests | 🟡 Medium (only if nothing renders until they finish) | 🔴 Low | 🔴 Low | 🟡 Medium (only if the main content depends on them) |
| CSS Files: Downloading and Parsing  | 🟢 High | 🟡 Medium (only if a script comes after them) | 🟢 High | 🟢 High |
| Images: Downloading and Rendering | 🟡 Medium (only if nothing else renders first) | 🔴 Low | 🟢 High | 🟡 Medium (only if the main content is an image) |
| Fonts: Downloading and Rendering  | 🟡 Medium (only if they are part of the initial content)  | 🔴 Low | 🟡 Medium (only if the page uses them while loading) | 🟡 Medium (only if the main content uses them) |

## Identifying opportunities in your own app
The network waterfall shows you how long each request took. The **Asset breakdown** shows what the data downloaded in the whole session was for, such as JS and images. It groups requests by what started them, so stylesheets loaded with a `<link>` tag count as **Link**, not **CSS**.

To see the size of each request and when it started, go to the **Inspector** tab and turn on its **Network** filter. Click the arrow next to it to filter by request type: **Fetch/XHR**, **Doc**, **JS**, **CSS**, **Img**, or **Other**. Expand a request to see its full timings.

![The Inspector tab in Dev mode with the Network filter menu open, listing request types from Fetch/XHR to Other](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_inspector_network_filter_77dfaf5c90.png)

Combine this with the cheat sheet above and you'll be able to pinpoint what are the contributing factors to your metric times.

### Examples

#### 1. Large Images
![A screenshot of the network tab showing the download of a large image that is slowing down performance](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_large_image_5e90ba8977.png)
Here we see a large image download that is delaying Page Loaded. It also delays LCP if it's the largest element on the screen.

#### 2. JS requests

![A screenshot of the network tab showing a list of JavaScript downloads that are delaying the performance metrics](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_blocking_js_a8e0dd0ecf.png)

In this example we see high DOM Interactive, FCP, and Page Loaded times caused by downloading many JavaScript files that block rendering. However, downloading JavaScript may not always impact every metric. Consider the following example: 

![The Network tab showing deferred JavaScript downloads that finish after DOM Interactive and FCP](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_deferred_js_194c3ba530.png)
Here we see the same files, but loaded with `defer`. DOM Interactive and FCP finish long before the downloads do, so we can conclude that these files aren't blocking the render of the screen. They only delay Page Loaded.

#### 3. Latency delays
![The Network tab showing small images that take more than one second each to download](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_image_latency_d87412ed00.png)

This example shows tiny images that are taking in excess of one second to download. This may be caused by server or network latency.

## Turning opportunities into results

Once you have identified which factors are affecting your page load times, here are some actionable next steps to improve them:

### JavaScript
* Optimize the order of files by ensuring that critical scripts load first.

* Defer or asynchronously load non-critical JavaScript.

* Minify files i.e. strip out comments, line breaks, and other unnecessary characters. Build tools like Vite and Next.js do this by default for production builds. If you don't use one, try [Terser](https://terser.org/).

* Remove unnecessary libraries, packages, and dependencies, or switch to less resource-intensive alternatives.

### Images
* Use image compression tools like [TinyPNG](https://tinypng.com/) or [ImageOptim](https://imageoptim.com/) to reduce file sizes without sacrificing quality.

* Choose modern image formats like WebP or AVIF, which offer better compression ratios than traditional formats like JPEG and PNG.

* Lazy-load images that are off-screen when the page loads. Don't lazy-load your main image, as this makes LCP worse.

* Serve correctly sized images based on the user's screen size by using responsive images with the `srcset` attribute.

### Server and network latency
* Use a Content Delivery Network (CDN). CDNs cache your static assets across multiple servers around the world, allowing users to access your content from the server closest to them.

* Fine-tune your load balancer and cache control policies to reduce the number of steps between the browser and your source content.

* Minimize your response payloads to return as little data as needed.

* Use compression algorithms like [Gzip](https://www.gnu.org/software/gzip/) or [Brotli](https://www.brotli.org/) to reduce file sizes and API responses.

![A screenshot showing the time saved downloading gzip-compressed API responses versus uncompressed responses](https://res.cloudinary.com/dmukukwp6/image/upload/performance_metrics_gzip_4cfe7932b8.png)
<Caption>Notice the big difference in time taken between the uncompressed response and the gzip-compressed response, which return the same data</Caption>

## Keep your app fast

After you ship a fix, go back to the [web vitals tab](https://app.posthog.com/web/web-vitals) and select **P90** to check that the page's score improved for most of your users, not just for you.

To catch the next slowdown, turn on the **Web vitals** [scout](/docs/self-driving/scouts) in [**Self-driving > Scouts**](https://app.posthog.com/inbox/scouts). A scout is an agent that checks your data on a schedule. This one compares each page's web vitals to Google's thresholds and to its own history, then files a report with the likely cause when a page is slow or gets worse. Each run [uses AI credits](/docs/self-driving/pricing), and the scout needs enough real traffic to tell a slow page from noise.

## Further reading

- [How to use session replays to get a deeper understanding of user behavior](/tutorials/explore-insights-session-recordings)
- [How to use session replays to improve your support experience](/tutorials/session-recordings-for-support)
- [What is real user monitoring (and how to set it up)](/product-engineers/real-user-monitoring)

<NewsletterForm />