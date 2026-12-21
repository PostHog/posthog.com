---
title: How to set up cross-domain tracking in PostHog
date: 2026-12-10
seo:
  metaTitle: How to track users across domains and subdomains
  metaDescription: Track the same user across your subdomains and separate domains with PostHog. Covers first-party cookies, bootstrapping IDs, and common setup problems.
author:
- ian-vanagas
tags:
- configuration
- persons
- product analytics
---

Using multiple website domains or subdomains is a common way to split up a product. For example, a company might have a marketing website, a web app, and documentation, each with their own subdomain.

We recommend using the same PostHog project across your product to ensure accuracy and consistency, but this can require tracking across domains and even across websites. To help with this, PostHog has both automatic cross-domain tracking and manual options for setting up cross-website tracking, and this tutorial shows how to set them up.

## Cross subdomain tracking with automatic first-party cookies

If you are using the [JavaScript snippet](/docs/libraries/js) or [`posthog-js`](/docs/libraries/js#option-2-install-via-package-manager), PostHog automatically sets a first-party cookie that works between subdomains. For example, the same cookie would work for `posthog.com`, `us.posthog.com`, and `merch.posthog.com`. If you initialize `posthog-js` or the snippet with either `localStorage+cookie` (the default) or just `cookie`, you don’t need to do more work to make this happen.

If you set the `defaults` config option to `2026-08-29` or later, the [shared cookie also wins over stale values](/docs/libraries/js/persistence#synchronize-identity-and-sessions-across-subdomains) in each subdomain's `localStorage`. This keeps the identity and session in sync when a user is identified on one subdomain while a tab is open on another.

First-party cookies ensure you get the most data possible, as third-party cookies often get blocked or removed. Similarly, you can [set up a reverse proxy to send events from your domain](/docs/advanced/proxy) so they aren’t intercepted by tracking blockers.

A few things to know about cross subdomain tracking:

- **Use the same project token everywhere.** Add the snippet or `posthog-js` with the same project token to your main domain and every subdomain. You don't need to bootstrap IDs between subdomains.
- **It only works between subdomains.** A cookie can't be shared between different domains like `posthog.com` and `hogflix.com`. For those, pass the IDs as shown in the next section.
- **It doesn't work on `localhost` or shared hosting domains.** Browsers don't share cookies between `localhost` and `app.localhost`, or between subdomains of public suffixes like `vercel.app` and `herokuapp.com`. Test cross subdomain tracking on your own domain.
- **Moving between subdomains isn't an outbound click.** The web analytics dashboard only counts clicks to a different domain as outbound clicks. To see users move from your website to your app, use [paths](/docs/product-analytics/paths) or a [funnel](/docs/product-analytics/funnels) with a `$host` filter on each step.
- **Cookieless mode works across subdomains too.** With [cookieless tracking](/docs/privacy/data-collection#cookieless-tracking), PostHog calculates a privacy-preserving hash from the user's IP address, user agent, and root domain. This means the same visitor gets the same ID on `website.com` and `app.website.com`. The hash changes daily, and it doesn't work across different domains.

## Cross website tracking by passing IDs across domains

Tracking users across different domains, like `posthog.com` and `hogflix.com`, requires some extra work. You need to pass users' `distinct_id` and `session_id` between PostHog initializations to ensure they are connected. This not only ensures tracking is accurate and consistent, but [session replays](/docs/data/sessions) and [feature flag evaluations](/docs/feature-flags/bootstrapping) work across domains too.

If you are using anonymous events, call `posthog.identify()` or `posthog.createPersonProfile()` before leaving the first site, to make sure that initial person properties like `$initial_referrer` are set correctly.

### Getting IDs on the first website

To do this, first, we need to get the `distinct_id` and `session_id` from the first website. To do this, we can call `posthog.get_distinct_id()` and `posthog.get_session_id()` and pass them in the URL hash to the second domain.

You can use query parameters (`?distinct_id=...`) instead of the hash (`#distinct_id=...`) if you prefer. Both work. The difference is that browsers don't send the hash to the server, so the IDs stay out of your server logs. If you use query parameters, read them on the second website with `window.location.search` instead of `window.location.hash`.

A bare-bones example in React looks like this:

```js
import React from 'react'
import { usePostHog } from '@posthog/react'

function FirstSite() {
  const posthog = usePostHog()

  const sessionId = posthog.get_session_id()
  const distinctId = posthog.get_distinct_id()

  return (
    <div className="card">
      <h1>First Site</h1>
      <p>This is the first site.</p>
      <a href={`https://domain2.com/#session_id=${sessionId}&distinct_id=${distinctId}`}>Go to Second Site</a>
    </div>
  )
}

export default FirstSite
```

### Bootstrapping the IDs on the second website

On the second website, we can check for the `session_id` and `distinct_id` in the URL hash and then bootstrap those values in our PostHog initialization.

In our bare-bones React example, our second website's `main.jsx` file would look like this:

```js
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'

// Parse hash parameters
const hashParams = new URLSearchParams(window.location.hash.substring(1))
const distinct_id = hashParams.get('distinct_id')
const session_id = hashParams.get('session_id')

posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  bootstrap: {
    sessionID: session_id,
    distinctID: distinct_id
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PostHogProvider client={posthog}>
      <App />
    </PostHogProvider>
  </StrictMode>,
)
```

This ensures that the `distinct_id` and `session_id` are the same on both domains.

### Using the JavaScript snippet

If you can only add the [JavaScript snippet](/docs/getting-started/install?tab=snippet) and some custom JavaScript to your websites, the setup is the same without React.

On the first website, keep your snippet as it is and add this script after it. It adds the IDs to any link to your second domain when a user clicks it:

```html
<script>
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="https://domain2.com"]')
    // Skip if PostHog hasn't loaded yet, so the link still works
    if (!link || !posthog.__loaded) return
    const url = new URL(link.href)
    url.hash = `session_id=${posthog.get_session_id()}&distinct_id=${posthog.get_distinct_id()}`
    link.href = url.toString()
  })
</script>
```

On the second website, keep the snippet's first part (the `!function(t,e){...}` loader) and replace its `posthog.init()` call with one that reads the IDs and bootstraps them:

```js
const hashParams = new URLSearchParams(window.location.hash.substring(1))

posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  bootstrap: {
    sessionID: hashParams.get('session_id'),
    distinctID: hashParams.get('distinct_id')
  }
})
```

### Identifying and merging users on the second website

We recommend bootstrapping the IDs if you need to track users across websites or domains. If you can't bootstrap, for instance if you can't access the window object, you can use a combination of `identify` and `alias` to merge the users instead. This requires a stable distinct ID like a username, app user ID, or email and won't connect the session replays and feature flag evaluations between the two sites.

The setup on the first website is the same: a link with the `distinct_id` in the URL hash (we don't use the `session_id`).

On the second website, we need to use the stable distinct ID to:

1. `identify` the anonymous distinct ID from the second website
2. `alias` the distinct ID from the first website

In our bare-bones React example, this looks like this:

```js
import React, { useState } from 'react'
import { usePostHog } from '@posthog/react'

function SignUpPage() {
  const [username, setUsername] = useState('')
  const posthog = usePostHog()
  const hashParams = new URLSearchParams(window.location.hash.substring(1))
  const old_distinct_id = hashParams.get('distinct_id')

  const handleSubmit = (e) => {
    e.preventDefault()
    posthog.identify(username)
    if (old_distinct_id) {
      posthog.alias(old_distinct_id, username)
    }
  }

  return (
    <div className="card">
      <h1>Sign Up</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
        />
        <button type="submit">Submit</button>
      </form>
    </div>
  )
}

export default SignUpPage
```

This connects the events from both sites to the same user. See our docs on [identifying users](/docs/product-analytics/identify) and using [alias](/docs/product-analytics/identify#alias-assigning-multiple-distinct-ids-to-the-same-user) for more details.

## Tracking journeys through a site you don't control

The methods above assume you run `posthog-js` on both sites, but many journeys send the user to a partner site you cannot instrument, such as a ticketing service, a checkout, or a payment provider. The user leaves your site, acts on the partner site, and comes back. You cannot see the partner leg, but you can keep the same person and session across the trip, and you can measure the leg as a gap between two of your own events.

### Put the IDs on the return URL

Most partners let you set a redirect or callback URL, so add `distinct_id` and `session_id` to that URL, and read them again when the user comes back.

```js
import { usePostHog } from '@posthog/react'

function CheckoutButton() {
  const posthog = usePostHog()

  const startCheckout = () => {
    const sessionId = posthog.get_session_id()
    const distinctId = posthog.get_distinct_id()

    // The partner returns the user to this URL after checkout.
    const returnUrl = `https://yoursite.com/return#session_id=${sessionId}&distinct_id=${distinctId}`

    posthog.capture('checkout_started', {}, { transport: 'sendBeacon', send_instantly: true })
    window.location.href = `https://partner.com/pay?return_url=${encodeURIComponent(returnUrl)}`
  }

  return <button onClick={startCheckout}>Pay</button>
}

export default CheckoutButton
```

> **Note:** Be wary about `session_id` and `distinct_id` in this case. Although neither is a PostHog credential and any script on your own page can already read them, a `distinct_id` can hold personal data if you set it to an email or account ID. The values can also be changed in transit, so don't treat the IDs you read back as trusted.

On your return page, read the IDs from the hash and bootstrap them, the same way you do on a second site you own. Turn off automatic pageview capture at the same time, so you can set the correct referrer on the return pageview yourself (see below):

```js
const hashParams = new URLSearchParams(window.location.hash.substring(1))
const distinct_id = hashParams.get('distinct_id')
const session_id = hashParams.get('session_id')

posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  capture_pageview: false,
  bootstrap: {
    sessionID: session_id,
    distinctID: distinct_id
  }
})
```

### Measure the partner leg with an event pair

You cannot capture events on the partner site. To measure the leg, capture one event when the user leaves and one event when the user comes back. In the example above, the events are `checkout_started` and a `checkout_returned` event on the return page.

`checkout_started` fires right before the browser leaves your site, so the example above captures it with `transport: 'sendBeacon'` and `send_instantly: true`. Without these options, [event batching](/docs/libraries/js/usage#sending-events-before-a-page-unload) can hold the event until after the navigation and drop it, which loses the first funnel step and overstates your conversion rate. Even with them, the browser controls final delivery, so treat it as best effort.

```js
posthog.capture('checkout_returned')
```

You can then build a [funnel](/docs/product-analytics/funnels) with `checkout_started` as the first step and `checkout_returned` as the second to see the drop off and time between the two steps.

### Fix the referrer and session reset

The return redirect arrives with the partner as the `$referrer`. This breaks attribution, because PostHog reads the partner as the source of the visit. The redirect can also start a new session, which splits one journey into two.

The bootstrap above fixes the session reset, because it keeps the same `session_id` across the round trip.

The referrer needs one more step. When `posthog.init()` runs on the return page, it captures a `$pageview` automatically, and that pageview reads the partner as the `$referrer`. Setting the referrer on `checkout_returned` alone does not fix this, because the automatic pageview carries the partner value too. This is why the return-page `init` above sets `capture_pageview: false`. Capture the pageview and the return event yourself, with the correct referrer on both:

```js
posthog.capture('$pageview', {
  $referrer: 'https://yoursite.com/checkout',
  $referring_domain: 'yoursite.com'
})

posthog.capture('checkout_returned', {
  $referrer: 'https://yoursite.com/checkout',
  $referring_domain: 'yoursite.com'
})
```

## Tracking users inside an iframe

If you embed a widget, form, or app in an iframe on another domain, PostHog in the iframe creates a new anonymous user. This is because browsers treat the iframe's storage as third-party and keep it separate from the page around it. The result is two people for one visitor: one on the page and one in the iframe.

To connect them, pass the IDs from the page into the iframe and bootstrap them, the same as for a second website. This requires PostHog with the same project token on both the page and the iframe.

On the page, set the iframe's `src` in the `loaded` callback, so the IDs are ready before the iframe loads:

```js
posthog.init("<ph_project_token>", {
  api_host: "<ph_client_api_host>",
  defaults: "<ph_posthog_js_defaults>",
  loaded: (posthog) => {
    const iframe = document.getElementById('posthog-widget')
    iframe.src = `https://widgets.example.com/form#session_id=${posthog.get_session_id()}&distinct_id=${posthog.get_distinct_id()}`
  }
})
```

In the iframe, use the same `bootstrap` initialization as the [second website](#using-the-javascript-snippet). Browsers can block or clear the iframe's storage, so pass the IDs every time the iframe loads.

If you host pages for your customers and they embed your widgets on their own websites, this only works when their pages also run PostHog with your project token. Without it, there are no IDs on the page to pass into the iframe. To [record sessions across iframes](/docs/session-replay/iframes), also set `session_recording.recordCrossOriginIframes` on both.

## Using third-party cookies (or their equivalent)

Another way is using third-party cookies (or an equivalent method) to get the data from one site to another. **This isn’t recommended**.

For example, you can add an iframe from one website and pull tracking data into another. To apply cookies when viewing an iframe on another website, your website needs to set cookies with the following header:

```
Set-Cookie: session=your_session; 
SameSite=None; Secure
```

This effectively makes it a third-party cookie, which many browsers, sites, and extensions block and remove. You can try to use it, but we recommend you use other methods.

## Further reading

- [How to use PostHog without cookie banners](/tutorials/cookieless-tracking)
- [Building a tracking cookies opt out banner in React](/tutorials/react-cookie-banner)
- [The complete guide to event tracking](/tutorials/event-tracking-guide)

<NewsletterForm />