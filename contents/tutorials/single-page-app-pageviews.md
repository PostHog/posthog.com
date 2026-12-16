---
title: Tracking pageviews in single-page apps (SPA)
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
  - yakko-majuri
date: 2026-12-10
seo:
  metaTitle: How to track SPA pageviews in Next.js, React, Vue, and more
  metaDescription: Capture every pageview in your single-page app with PostHog. Setup steps for Next.js, React Router, Vue, Svelte, and Angular.
tags:
  - configuration
  - events
  - product analytics
---

A single-page application (or SPA) dynamically loads content for new pages using JavaScript instead of loading new pages from the server. Ideally, this enables users to navigate the app without waiting for new pages to load, providing a seamless user experience.

PostHog's JavaScript Web SDK automatically captures pageview events on page load. The problem with SPAs is that **page loads don't happen beyond the initial one**. This means user navigation in your SPA isn't tracked.

Luckily, you can opt in to tracking this behavior by setting the `defaults` config option when initializing PostHog. Any `defaults` date from `2025-05-24` onward sets `capture_pageview: 'history_change'`, which captures SPA navigation using the browser [history API](https://developer.mozilla.org/en-US/docs/Web/API/History_API).

> **Note:** `history_change` captures a pageview when the URL path changes. It doesn't capture a pageview when only the query string or hash changes, such as `/products?page=2` or `/docs#install`. If your router navigates like this, set `capture_pageview: { path: true, search: true, hash: true }` instead.

This tutorial shows you how to automatically capture pageviews following the recommended approach with the updated defaults for the most popular SPA frameworks like [Next.js](#tracking-pageviews-in-nextjs-app-router), [React Router](#tracking-pageviews-in-react-router-v7-and-later), [Vue](#tracking-pageviews-in-vue), [Svelte](#tracking-pageviews-in-svelte), and [Angular](#tracking-pageviews-in-angular). 

> **Prerequisite:** Each of these requires you to have an app created and PostHog installed. To install the [PostHog JavaScript Web SDK](/docs/libraries/js), run the following command for the package manager of your choice:
>
> ```bash
> yarn add posthog-js@1
> # or
> npm install --save posthog-js@1
> # or
> pnpm add posthog-js@1
> # or
> bun add posthog-js@1
> ```
>
> The React Router sections also use the `PostHogProvider` component, so for those, install `@posthog/react@1` too.

## Tracking pageviews in Next.js (app router)

To add PostHog to your [Next.js app](/docs/libraries/next-js) and use it to capture pageviews, create an `instrumentation-client.js` file in the root of your project (Next.js 15.3 or later). Initialize PostHog in it with your project token and host (from your [project settings](https://us.posthog.com/project/settings)).

```js
// instrumentation-client.js
import posthog from 'posthog-js'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
})
```

Next.js runs this file in the browser before your app renders, so you don't need a provider component or any changes to `app/layout.js`.

## Tracking pageviews in React Router v7 and later

If you are using [React Router](https://reactrouter.com/) in framework mode, start by adding `posthog-js` and `@posthog/react` to `ssr.noExternal` in your `vite.config.ts` file. This makes Vite bundle them for server-side rendering.

```ts file=vite.config.ts
// ... imports

export default defineConfig({
  // ... existing config
  ssr: {
    noExternal: ['posthog-js', '@posthog/react']
  }
});
```

Next, initialize PostHog in `app/entry.client.tsx` and pass it to your app with the `PostHogProvider` component. If you don't have this file yet, run `npx react-router reveal entry.client` to create it.

```tsx
// app/entry.client.tsx
import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
})

startTransition(() => {
  hydrateRoot(
    document,
    <PostHogProvider client={posthog}>
      <StrictMode>
        <HydratedRouter />
      </StrictMode>
    </PostHogProvider>
  );
});
```

## Tracking pageviews in React Router v6

If you are using React Router v6 (`react-router-dom`) in a Vite app, initialize PostHog in `src/main.jsx` and wrap your router in the `PostHogProvider` component. 

```js
// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'
import App from './App'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PostHogProvider client={posthog}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PostHogProvider>
  </StrictMode>,
)
```

## Tracking pageviews in Vue

After creating a [Vue app](/docs/libraries/vue-js) and setting up the `vue-router`, initialize PostHog in your `src/main.js` file **before** you mount your app. 

```js
// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import posthog from 'posthog-js'

const app = createApp(App)

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
})

app.use(router)
app.mount('#app')
```

## Tracking pageviews in Svelte

If you haven't already, start by creating a `hooks.client.js` file for [your SvelteKit app](/docs/libraries/svelte) in your `src` folder. SvelteKit runs its `init` function once when your app starts in the browser.

```js
// src/hooks.client.js
import posthog from 'posthog-js'

export function init() {
  posthog.init('<ph_project_token>', {
    api_host: '<ph_client_api_host>',
    defaults: '<ph_posthog_js_defaults>',
  })
}
```

## Tracking pageviews in Angular

To start tracking pageviews in [Angular](/docs/libraries/angular), begin by initializing PostHog in `src/main.ts`.

```ts
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import posthog from 'posthog-js';

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: "<ph_posthog_js_defaults>",
});

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

If your app is on Angular 19 or earlier, the root component is `AppComponent` in `./app/app.component` instead.

> **Note:** If you already set up PostHog with the `PosthogService` from the [Angular docs](/docs/libraries/angular), don't add this code to `main.ts` too. PostHog ignores a second `posthog.init()` call. Instead, set `defaults` in the `posthog.init()` call in your service.

## Further reading

- [What to do after installing PostHog in 5 steps](/tutorials/next-steps-after-installing)
- [What engineers get wrong about analytics](/newsletter/misconceptions-about-analytics)
- [Complete guide to event tracking](/tutorials/event-tracking-guide)

<NewsletterForm />
