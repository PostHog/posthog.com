---
title: 'How to set up Next.js analytics, feature flags, and more'
date: 2026-12-21
seo:
  metaTitle: How to set up Next.js analytics and feature flags
  metaDescription: Add PostHog to a Next.js App Router app. Capture pageviews and custom events, use feature flags, and track events from API routes with the Node SDK.
author:
  - ian-vanagas
showTitle: true
sidebar: Docs
tags:
  - configuration
  - feature flags
  - events
---

Next.js is one of the most popular frameworks for building web apps. Have one and need to know what users are doing in these apps or release a feature safely? PostHog can help.

In this tutorial, we'll create a simple Next.js app and set up PostHog on the client and server side. We'll also capture pageviews and custom events, set up feature flags, and more.

import { CalloutBox } from 'components/Docs/CalloutBox'

<CalloutBox type="info" title="Looking for the pages router?">

  If you use Next.js with the **pages** router, check out our other [Next.js pages router analytics tutorial](/tutorials/nextjs-pages-analytics).
    
</CalloutBox>

## Creating a Next.js app with the app router

First, once [Node is installed](https://nodejs.org/en/download/), create a Next.js app. Run the command below. The `--js` flag creates a JavaScript project with the App Router and uses the recommended defaults for every other option.

```bash
npx create-next-app@latest next-app --js
```

We name our app `next-app` and can go into the newly created folder to run it.

```bash
cd next-app
npm run dev
```

This opens a new page showing we are running Next.js.

![Next.js app](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_analytics_nextjs_app_4de6e0b3c9.png)

Next, we'll add a couple pages to the app. In the app folder, create a new folder named `about` and create a `page.js` file inside with a basic component.

```js
// app/about/page.js
import Link from 'next/link'

export default function About() {
  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-bold">About</h1>
      <Link href="/" className="underline">Go home</Link>
    </main>
  )
}
```

Change our app `page.js` file to a title and a link to the new `about` page.

```js
// app/page.js
import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-bold">Home</h1>
      <Link href="/about" className="underline">Go to About</Link>
    </main>
  )
}
```

The `className` values are [Tailwind CSS](https://tailwindcss.com/) classes, which `create-next-app` sets up by default. You can now move between the home and about pages which will be useful for testing event capture next.

## Setting up PostHog on the client side

First, [sign up for PostHog](https://app.posthog.com/signup) if you haven't already (it's free). 

Next, install PostHog's JavaScript Web SDK:

```bash
npm install posthog-js@1
```

We need your project token and client API host. You can get both from your [project settings](https://app.posthog.com/settings/project). Add both of these to a `.env.local` file in our base directory.

``` file=.env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
```

We can now initialize PostHog. Next.js 15.3 added support for `instrumentation-client.js|ts` which we can use to initialize PostHog. Create an `instrumentation-client.js` file in the base directory and add the following code:

```js
// instrumentation-client.js
import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: '<ph_posthog_js_defaults>',
});
```

After you set this up and restart your app, PostHog starts autocapturing events and pageviews. If you have enabled session replays in [your project settings](https://app.posthog.com/settings/project-replay), these will also be captured. 

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_analytics_events_2f04b86d0c.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/Clean_Shot_2025_07_15_at_13_12_00_2x_27d9fe2fca.png"
  alt="Events in PostHog"
  classes="rounded"
/>


<CalloutBox type="info" title="Setting up a reverse proxy ">

We highly recommend setting up a reverse proxy to ensure requests aren't blocked by tracking blockers. You can find instructions for doing this in our [reverse proxy guide](/docs/advanced/proxy).

</CalloutBox>

## Capturing custom events

Initializing PostHog on the client side means you can use it in all your client-side rendered Next.js components (the ones with the `"use client"` directive). To show this, we can create a button that captures a custom event when clicked.

Simply, import PostHog into your `page.js` and call `posthog.capture()` when the button is clicked like this:

```js
// app/page.js
'use client'
import Link from 'next/link'
import posthog from 'posthog-js'

export default function Home() {

  const captureButtonClick = () => {
    posthog.capture('button_clicked', {
      cool: true
    })
  }

  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-bold">Home</h1>
      <Link href="/about" className="underline">Go to About</Link>
      <button onClick={captureButtonClick} className="rounded border px-4 py-2">Click me</button>
    </main>
  )
}
```

## Setting up feature flags

You can use feature flags to control what users see in your app. For example, you can show a new feature to a subset of users and then roll it out to all users over time.

To set one up, go to the [feature flags page](https://app.posthog.com/feature_flags) in PostHog and create a new feature flag. Give it a key (I chose `main-cta`), make sure to roll it out to 100% of users, and click **Save**. 

<ProductScreenshot
  imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_analytics_flag_ui_cf0b438744.png"
  imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/Clean_Shot_2025_07_15_at_13_44_15_2x_485233b39a.png"
  alt="Feature flag in PostHog"
  classes="rounded"
/>

Next, we can add an `isFeatureEnabled` check to our `page.js` file to show a new button if the feature flag is enabled. We call it inside `posthog.onFeatureFlags()`, which runs once flags have loaded, so the check doesn't run before PostHog knows the flag's value.

```js
// app/page.js
'use client'
import Link from 'next/link'
import posthog from 'posthog-js'
import { useState, useEffect } from 'react'

export default function Home() {

  const [showMainCTA, setShowMainCTA] = useState(false)

  const captureButtonClick = () => {
    posthog.capture('button_clicked', {
      cool: true
    })
  }

  useEffect(() => {
    return posthog.onFeatureFlags(() => {
      setShowMainCTA(posthog.isFeatureEnabled('main-cta'))
    })
  }, [])

  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-bold">Home</h1>
      <Link href="/about" className="underline">Go to About</Link>
      <button onClick={captureButtonClick} className="rounded border px-4 py-2">Click me</button>
      {showMainCTA && <button className="rounded bg-blue-600 px-4 py-2 font-bold text-white">Sign up to get rich!!!</button>}
    </main>
  )
}
```

When you go to the home page, you should see the new button. You can also test that disabling the feature flag removes the button.

![Feature flag controls button](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_analytics_flag_button_38fb45f808.png)

## Identifying users

By default, PostHog gives each visitor an anonymous distinct ID. When a user logs in, call `posthog.identify()` with their ID from your database or authentication system. This connects their anonymous events to their person profile, and lets you add person properties like their email. When they log out, call `posthog.reset()` so the next user on the same browser gets a new anonymous ID.

To show this, add **Log in** and **Log out** buttons to `page.js`:

```js
// app/page.js
'use client'
import Link from 'next/link'
import posthog from 'posthog-js'
import { useState, useEffect } from 'react'

export default function Home() {

  const [showMainCTA, setShowMainCTA] = useState(false)

  const captureButtonClick = () => {
    posthog.capture('button_clicked', {
      cool: true
    })
  }

  const logIn = () => {
    // Use the user's ID from your database or authentication system
    posthog.identify('user_123', {
      email: 'max@hedgehogmail.com',
      name: 'Max the Hedgehog'
    })
  }

  const logOut = () => {
    posthog.reset()
  }

  useEffect(() => {
    return posthog.onFeatureFlags(() => {
      setShowMainCTA(posthog.isFeatureEnabled('main-cta'))
    })
  }, [])

  return (
    <main className="flex flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-bold">Home</h1>
      <Link href="/about" className="underline">Go to About</Link>
      <button onClick={captureButtonClick} className="rounded border px-4 py-2">Click me</button>
      <button onClick={logIn} className="rounded border px-4 py-2">Log in</button>
      <button onClick={logOut} className="rounded border px-4 py-2">Log out</button>
      {showMainCTA && <button className="rounded bg-blue-600 px-4 py-2 font-bold text-white">Sign up to get rich!!!</button>}
    </main>
  )
}
```

When you click **Log in**, PostHog links your earlier anonymous events to the `user_123` person and sets their email and name. It also reloads feature flags for the identified user, so the `onFeatureFlags` callback runs again and the button updates if the flag's value changes.

In a real app, call `identify()` after a successful login and again when a logged-in user reloads the page, so their events stay connected. See our [guide to identifying users](/tutorials/identifying-users-guide) for more details.

## Setting up PostHog on the server side

A key part of the popularity of Next.js is its combination of client and server options. PostHog supports both, but you need to install and use the PostHog Node SDK for the server side.

To do this, start by installing the PostHog Node SDK.

```bash
npm install posthog-node@6
```

Next, create a `posthog.js` file in the app folder that returns a PostHog Node client:

```js
// app/posthog.js
import { PostHog } from 'posthog-node'

export default function PostHogClient() {
  const posthogClient = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    flushAt: 1,
    flushInterval: 0
  })
  return posthogClient
}
```

Setting `flushAt` to `1` and `flushInterval` to `0` sends each event right away instead of batching it. This matters because Next.js server code often runs in serverless functions, which can stop as soon as the response is sent. If you run Next.js as a long-running Node server instead (for example, `next start` on your own infrastructure), create one shared client and keep the default batching.

This client can then be used in API routes and server-rendered components.

## Using PostHog in API routes

To show you how to add PostHog to Next.js API routes, we can create a simple API route that captures a custom event.

To connect server events to the same user as client events, the server needs the user's distinct ID. PostHog's [`tracing_headers`](/docs/libraries/next-js#linking-client-and-server-events) option adds it to your app's `fetch` requests as an `X-POSTHOG-DISTINCT-ID` header. Add it to `instrumentation-client.js` with your app's hostnames:

```js
// instrumentation-client.js
import posthog from 'posthog-js'

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: '<ph_posthog_js_defaults>',
  tracing_headers: ['localhost'], // add your production domain, like 'example.com'
});
```

Next, create a new `api` folder in the `app` folder, a `hello` folder inside it, and then a `route.js` file inside that. In it, import the `PostHogClient` from the `posthog.js` file, get the distinct ID from the `x-posthog-distinct-id` header, and call `posthog.capture()`. Then call `posthog.shutdown()` inside [`after`](https://nextjs.org/docs/app/api-reference/functions/after) so pending events are sent after the response, without delaying it:

```js
// app/api/hello/route.js
import { after } from 'next/server'
import posthogClient from '../../posthog'

export async function GET(request) {

  const distinctId = request.headers.get('x-posthog-distinct-id') ?? undefined

  const posthog = posthogClient()

  posthog.capture({
    distinctId: distinctId,
    event: 'hello_world',
    properties: {
      message: "Howdy!"
    }
  })
  after(() => posthog.shutdown())

  return Response.json({ message: "Howdy!" });
}
```

To test it, open your browser's developer console on your app's home page and run `fetch('/api/hello')`. You should see a `hello_world` event in PostHog with the same person as your pageviews.

After a user logs in and you call `identify()`, the header carries their identified distinct ID, so server events go to the same person as their client events.

> **Note:** If a request has no `x-posthog-distinct-id` header (for example, a request from `curl`), the distinct ID is `undefined`. The Node SDK then captures the event without a person profile instead of grouping every such request under one person. If your server already knows the logged-in user from your authentication system, use that ID instead of the header.

Server-side events create or update a person profile by default, while posthog-js only creates profiles for identified users. To capture an event without a person profile, pass `options: { process_person_profile: false }` to `posthog.capture()`.

### Setting up feature flags in API routes

Feature flags are similar for API routes. Call `posthog.evaluateFlags()` with a distinct ID, then check the flag key with `flags.isEnabled()`. Pass the same `flags` to `posthog.capture()` to add the flag values to the event, like this:

```js
// app/api/hello/route.js
import { after } from 'next/server'
import posthogClient from '../../posthog'

export async function GET(request) {

  const distinctId = request.headers.get('x-posthog-distinct-id') ?? undefined

  const posthog = posthogClient()

  const flags = distinctId ? await posthog.evaluateFlags(distinctId) : undefined
  const isMainCTAEnabled = flags?.isEnabled('main-cta') ?? false

  posthog.capture({
    distinctId: distinctId,
    event: 'hello_world',
    properties: {
      message: "Howdy!"
    },
    flags: flags
  })
  after(() => posthog.shutdown())

  return Response.json({ message: "Howdy!", isMainCTAEnabled: isMainCTAEnabled });
}
```

With this, you have the basics of PostHog set up on both the client and server side with Next.js and the app router.

## Further reading

- [How to set up Next.js pages router analytics, feature flags, and more](/tutorials/nextjs-pages-analytics)
- [How to set up Next.js A/B tests](/tutorials/nextjs-ab-tests)
- [An introductory guide to identifying users in PostHog](/tutorials/identifying-users-guide)

<NewsletterForm />