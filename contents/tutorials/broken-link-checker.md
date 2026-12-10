---
title: How to create a broken link (404) checker
date: 2026-12-10
author:
  - ian-vanagas
seo:
  metaTitle: How to build a broken link (404) checker in Next.js
  metaDescription: Capture 404s in your Next.js app with PostHog, then use a scout to check them every day and send only the broken links worth fixing to Slack.
showTitle: true
sidebar: Docs
tags:
  - actions
  - configuration
  - product os
---

Broken links and 404s are frustrating for users. Without a way to check for them, you might not realize they exist and can’t fix them. 

This tutorial shows you how to create a broken link checker for a Next.js app. It captures an event when a user visits a page that doesn’t exist, then uses a [scout](/docs/self-driving/scouts) to check those events every day and post the broken links worth fixing to Slack.

## Creating a Next.js app and adding PostHog

To start, create a Next.js app. The command below creates a JavaScript app with the App Router and the default options for everything else.

```bash
npx create-next-app@latest 404s --js --yes
```

Next, go into your newly created `404s` folder and install `posthog-js`.

```bash
cd 404s 
npm i posthog-js@1
```

In the root of your project (not the `app` folder), create an `instrumentation-client.js` file where we initialize PostHog on the client side. Next.js runs this file before your app loads, so you can import `posthog` from `posthog-js` anywhere in your app afterward.

```js
// instrumentation-client.js
import posthog from 'posthog-js'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
})
```

## Building a custom 404 page

To capture broken link events, create a custom 404 page to send details to PostHog. In your `app` folder, create a file named `not-found.js`. In this file, set up PostHog to send an event and return a component saying the page isn’t found.

```js
// app/not-found.js
'use client'
import Link from 'next/link';
import posthog from 'posthog-js';
import { useEffect } from 'react';
 
export default function NotFound() {
  useEffect(() => {
    posthog.capture('not_found');
  }, []);

  return (
    <div>
      <h2>Not Found</h2>
      <p>Could not find requested resource</p>
      <p>
        <Link href="/">Go home</Link>
      </p>
    </div>
  );
}
```

Once done, build the app and run it. We don’t use the development server because React runs effects twice in development, which captures every 404 twice.

```bash
npm run build
npm start
```

When you go to a route that doesn’t exist, like [http://localhost:3000/test](http://localhost:3000/test), your app captures a `not_found` event and returns the component.

![Not found event](https://res.cloudinary.com/dmukukwp6/image/upload/s2_not_found_events_light_d068349378.png)

## Checking 404s with a scout

You could send a Slack message for every `not_found` event, but most 404s aren’t worth your attention. They are bots probing for non-existent pages, typos, and one-off guesses. The ones worth fixing are links on your own site that point nowhere and old URLs that people keep visiting.

A [scout](/docs/self-driving/scouts) is a scheduled agent that reads your PostHog data, decides what’s worth surfacing, and files a [report](/docs/self-driving/reports) with the evidence and a suggested fix. We can create one to check our `not_found` events every day.

Go to [**Self-driving > Scouts**](https://app.posthog.com/inbox/scouts), click **New scout**, then **Chat with an agent**, and describe what you want it to watch. For example:

```text
Create a scout that checks my not_found events every day. Ignore one-off hits,
typos, bots, and probes like /wp-admin. Report a broken URL when real visitors
keep hitting it, or when my own site links to it. To find the linking page, use
the $pageview before the 404 page's own $pageview with the same $session_id and
$window_id. If there is none, for example because the link opened in a new tab,
use the 404 page's $referrer. Before you suggest a link edit, check that the
linking page actually links to the broken URL. Group 404s that share a cause,
like a moved section, into one report, and suggest the fix: update the link or
add a redirect.
```

Once it’s created, send its reports to Slack:

1. Open the scout and click **Settings**.

2. Under **Slack destination**, connect your Slack workspace if you haven’t already and select it.

3. Choose **Channel** and pick the channel to post in. PostHog needs to be in the channel, so invite it with `/invite @PostHog` first.

To test it, click **Run now**. The scout treats visits from your own testing, like 404s on `localhost`, as noise, so expect it to find nothing until real users hit your broken links. When it does find something, the report lands in your [inbox](/docs/self-driving/inbox) and your Slack channel with the dead URL, the page linking to it, and the fix.

<CalloutBox type="info" title="Catching 404s from crawlers and AI agents">

Visitors who don’t run JavaScript, like crawlers and AI agents, never trigger `not_found`. To have your scout see their 404s too, [send your server or CDN logs](/docs/web-analytics/sending-http-logs) to PostHog as `$http_log` events with their `status_code`. Then update your scout’s prompt to also check `$http_log` events where `status_code` is 404.

</CalloutBox>

## Further reading

- [How to set up Next.js monitoring](/tutorials/nextjs-monitoring)
- [How to track new and returning users in PostHog](/tutorials/track-new-returning-users)
- [How to improve web app performance using PostHog session replays](/tutorials/performance-metrics)

<NewsletterForm />