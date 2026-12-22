---
title: How to set up Next.js A/B tests
date: 2026-12-22
seo:
  metaTitle: How to run A/B tests in Next.js with PostHog
  metaDescription: Set up an A/B test in a Next.js App Router app with PostHog. Bootstrap feature flags on the server and show each variant without flicker.
author:
  - ian-vanagas
tags:
  - experimentation
  - feature flags
---

[A/B tests](/experiments) are a way to make sure the content of your Next.js app performs as well as possible. They compare two or more variations on their impact on a goal.

PostHog's experimentation tool makes it easy to set up A/B tests. This tutorial shows you how to build a basic Next.js app (with the app router), add PostHog to it with [`@posthog/next`](/docs/libraries/next-js/posthog-next), bootstrap feature flag data, and set up the A/B test in the app.

## 1. Create a Next.js app

We will create a basic Next.js app with a simple button to run our test on. First, make sure [Node is installed](https://nodejs.org/en/download/) (22.22 or newer, which `@posthog/next` needs), then create a Next.js app and go into its folder:

```bash
npx create-next-app@latest next-ab --js
cd next-ab
```

This creates a JavaScript app with the app router and the recommended defaults. Once created, go to your `app/page.js` file and set up a basic page with a heading and a button.

```js
// app/page.js
export default function Home() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Next.js A/B tests</h1>
      <button
        id="main-cta"
        className="rounded-full bg-foreground px-4 py-2 text-background"
      >
        Click me
      </button>
    </main>
  );
}
```

Once done, run `npm run dev` and go to `http://localhost:3000` to see your app.

![App](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_ab_tests_app_3b14a0b3f8.png)

## 2. Add PostHog

To track our app and set up an A/B test, we install PostHog. If you don't have a PostHog instance already, you can [sign up for free](https://app.posthog.com/signup).

Start by installing the `@posthog/next` SDK. It sets up PostHog on both the client and the server, which we need for bootstrapping later.

```bash
npm install @posthog/next@1
```

Next, add your project token and API host to a `.env.local` file in the root of your app. You can find them in your [project settings](https://app.posthog.com/settings/project).

```bash
# .env.local
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<ph_project_token>
NEXT_PUBLIC_POSTHOG_HOST=<ph_client_api_host>
```

Then create a `proxy.js` file in the root of your app (next to the `app` folder). Its middleware sets an identity cookie on the first visit, so the server and the client use the same distinct ID. It also sends PostHog requests through your domain at `/ingest`, which helps avoid ad blockers.

```js
// proxy.js
import { postHogMiddleware } from "@posthog/next";

export default postHogMiddleware({ proxy: true });

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
```

PostHog API paths end with a slash, so add `skipTrailingSlashRedirect` to the config in `next.config.mjs`. Keep the rest of the config as it is:

```js
// next.config.mjs
const nextConfig = {
  // ...the rest of your config
  skipTrailingSlashRedirect: true,
};
```

Finally, add `PostHogProvider` and `PostHogPageView` to `app/layout.js`. Keep the rest of the file as it is:

```js
// app/layout.js
import { Geist, Geist_Mono } from "next/font/google";
import { PostHogProvider, PostHogPageView } from "@posthog/next";
import "./globals.css";

// ...fonts and metadata

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PostHogProvider
          clientOptions={{ api_host: "/ingest", defaults: "<ph_posthog_js_defaults>" }}
        >
          <PostHogPageView />
          {children}
        </PostHogProvider>
      </body>
    </html>
  );
}
```

> **Note:** If you already set up PostHog with `posthog.init` in `instrumentation-client.js` or your own provider, remove that setup. `PostHogProvider` doesn't initialize PostHog a second time, so its options and the bootstrapping in step 5 would be ignored.

When you restart your app and reload the page, you should see a `$pageview` event in [your activity tab](https://app.posthog.com/activity/explore) in PostHog.

## 3. Creating an action for our experiment metric

To measure the impact of our change, we need an [experiment metric](/docs/experiments/metrics). To set this up, we can create an [action](/docs/data/actions) from the events PostHog [autocaptures](/docs/product-analytics/autocapture) using the [toolbar](/docs/toolbar).

To launch the toolbar, go to the [Toolbar page](https://app.posthog.com/toolbar) in PostHog, click **Add authorized URL**, enter `http://localhost:3000`, and click **Save URL**. Then click **Launch** next to it. To create an action with the toolbar, click:

1. The magnifying glass icon (inspect) in the toolbar
2. The "Click me" button
3. **Create a new action**

Name the action "Clicked Main CTA" and make sure only **Selector** is ticked. Leave **Text** unticked, so the action matches the button by its `#main-cta` selector whatever its text says. Otherwise, clicks on the test variant's button don't count toward your metric. Then click **Create action**.

![Action](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_ab_tests_action_986957db80.png)

> **Note:** You can also use a custom event as a goal metric. See our [full Next.js analytics tutorial](/tutorials/nextjs-analytics#capturing-custom-events) for how to set up custom event capture.

## 4. Creating an experiment

With PostHog installed and our action set up, we're ready to create our experiment. To do so, go to the [Experiments tab](https://app.posthog.com/experiments) in PostHog, click **New experiment**, and then:

1. Name your A/B test and set the **Feature flag key** to `main-cta`. Click **Continue**.
2. Keep the default `control` and `test` variants and click **Continue**.
3. Click **Add primary metric** and choose **Single-use**. Keep **Funnel** as the metric type, change the step from **Pageview** to the "Clicked Main CTA" action, and click **Create**.
4. Click **Save as draft**.

![The first step of PostHog's new experiment wizard with the name Main CTA test and the feature flag key main-cta](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_ab_tests_new_experiment_136b791fbd.png)

![PostHog's Create experiment metric dialog with Funnel selected and the Clicked Main CTA action as the funnel step](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_ab_tests_metric_34c8c6679d.png)

Once done, you're ready to go back to your app to start implementing it. Keep the experiment as a draft for now. You launch it in step 7, after you check that both variants work.

## 5. Bootstrapping feature flags

A/B testing in PostHog relies on feature flag data. To ensure that feature flag data is available as soon as possible, we evaluate the flags on the server and pass them to the client-side initialization of PostHog (known as [bootstrapping](/docs/feature-flags/bootstrapping)).

`@posthog/next` does this for you. Because the proxy file sets the identity cookie on the first visit, the server evaluates the flags for the same distinct ID that the client uses.

To turn it on, add `bootstrapFlags` to the `PostHogProvider` in `app/layout.js`. Bootstrapping reads the request's cookies, and new Next.js apps use [Cache Components](https://nextjs.org/docs/app/getting-started/cache-components), which need request-time data inside a `<Suspense>` boundary. So also wrap the provider in `<Suspense>`:

```js
// app/layout.js
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { PostHogProvider, PostHogPageView } from "@posthog/next";
import "./globals.css";

// ...fonts and metadata

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense>
          <PostHogProvider
            clientOptions={{ api_host: "/ingest", defaults: "<ph_posthog_js_defaults>" }}
            bootstrapFlags
          >
            <PostHogPageView />
            {children}
          </PostHogProvider>
        </Suspense>
      </body>
    </html>
  );
}
```

Now, feature flag data is available as soon as PostHog loads. Bootstrapping flags like this ensures a user's experience is consistent and you track them accurately.

> **Note:** `bootstrapFlags` renders every page under this layout at request time, so those pages can't be static. If only some pages run experiments, add the provider with `bootstrapFlags` to the narrowest layout that needs it.

## 6. Implementing our A/B test

The final part is to implement the A/B test in our component. There are two ways to do this:

1. A client-side implementation where we use a PostHog hook to control display logic.
2. A server-side implementation where we evaluate the flag in a server component.

### Client-side implementation

To set up our A/B test in `app/page.js`:

1. Change it to a client component.
2. Use the `useFeatureFlag` hook to get the `main-cta` flag.
3. Change the button text based on the flag's variant.

```js
// app/page.js
"use client";
import { useFeatureFlag } from "@posthog/next";

export default function Home() {
  const flag = useFeatureFlag("main-cta");
  const buttonText =
    flag?.variant === "test" ? "Click this button for free money" : "Click me";

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Next.js A/B tests</h1>
      <button
        id="main-cta"
        className="rounded-full bg-foreground px-4 py-2 text-background"
      >
        {buttonText}
      </button>
    </main>
  );
}
```

Because the flags are bootstrapped, the hook returns the user's variant on the first render, and the page loads with the right button text without a "flicker." The hook also sends a `$feature_flag_called` event. PostHog copies it into the `$experiment_exposure` event that it uses to count the user as [exposed](/docs/experiments/exposures) to the experiment.

### Server-side implementation

We can also evaluate the flag in a server component. Create a `lib/posthog.js` file in the root of your app that sets up the server-side client:

```js
// lib/posthog.js
import "server-only";
import { createPostHog } from "@posthog/next";

export const { getPostHog } = createPostHog();
```

Then change the `app/page.js` component to be server-rendered. It gets the request's PostHog client, evaluates the flags, and uses the `main-cta` variant to set the button text:

```js
// app/page.js
import { getPostHog } from "@/lib/posthog";

export default async function Home() {
  const posthog = await getPostHog();
  const flags = await posthog.evaluateFlags();
  const flag = flags.getFlag("main-cta");
  const buttonText =
    flag === "test" ? "Click this button for free money" : "Click me";

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Next.js A/B tests</h1>
      <button
        id="main-cta"
        className="rounded-full bg-foreground px-4 py-2 text-background"
      >
        {buttonText}
      </button>
    </main>
  );
}
```

This shows your updated button text immediately on load. `getPostHog()` reads the same identity cookie as the client, so `getFlag()` returns the same variant the client has. `getFlag()` also sends the `$feature_flag_called` event, which PostHog copies into the `$experiment_exposure` event for the experiment. Don't use `getAllFlags()` to choose the variant, because it doesn't send this event and users who only see the server-rendered variant won't show up in your results. Clicks on the button are still captured on the client.

> **Note:** The server sends the exposure event in the background. On Vercel, install `@vercel/functions` so `@posthog/next` can send it after the response. On other serverless hosts, pass your platform's `waitUntil` to `createPostHog({ options: { waitUntil } })`, or the event can be lost when the function stops.

## 7. Testing and launching the experiment

Before you launch the experiment, check that both variants work. A draft experiment's feature flag is disabled, so every user sees the control text. To test, enable the flag and force your own browser into a variant with an override. The users in this app don't log in, so use the `utm_source` URL parameter to match yourself:

1. On the experiment's page, click the link icon next to `main-cta` to open its feature flag.
2. Turn on **Enable feature flag**.
3. Add a condition set where the person property `utm_source` equals `test`, and set its rollout to 100%.
4. Set the condition set's optional override to the `test` variant, and save the flag.

Then go to `http://localhost:3000/?utm_source=test` and reload the page. Your first visit records `utm_source` on your person profile, so the override applies from the second load, and the button shows "Click this button for free money." To check the control variant, change the override to `control` and reload.

When both variants work, remove the condition set, save the flag, and click **Launch** on the experiment's page. The results only include users from after the launch, so your test visits don't count.

As users visit your app, the experiment's page shows how many users saw each variant and the conversion rate of the "Clicked Main CTA" funnel for each. PostHog shows the delta and the chance that each variant wins once it has enough data. To get a summary of the results and a recommendation on what to do next, you can also [ask PostHog AI](/docs/experiments/analyze-experiments-ai).

![A running PostHog experiment with 40 exposures and the Clicked Main CTA funnel conversion rate for the control and test variants](https://res.cloudinary.com/dmukukwp6/image/upload/nextjs_ab_tests_results_42459e7e99.png)

## Further reading

- [How, when, and where to run your first A/B test](/product-engineers/how-to-do-ab-testing)
- [10 things we've learned about A/B testing for startups](/newsletter/what-we've-learned-about-ab-testing)
- [How to set up Next.js analytics, feature flags, and more](/tutorials/nextjs-analytics)

<NewsletterForm />
