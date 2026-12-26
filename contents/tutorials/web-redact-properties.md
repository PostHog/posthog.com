---
title: How to redact event data before it is sent to PostHog
date: 2026-12-21
seo:
  metaTitle: How to redact event data with PostHog's before_send hook
  metaDescription: Redact URLs, referrers, hosts, and user agents from events before they leave the browser with PostHog's before_send hook, and stop PostHog storing client IPs.
showTitle: true
author:
  - vincent-ge
tags:
  - configuration
  - data management
  - product os
---

When collecting data to better understand your customers, it's important to comply with [privacy regulations](/docs/privacy).

Sometimes, this means certain information should **never** make it to PostHog servers. This tutorial shows you how to hide or redact information on the [PostHog JavaScript Web SDK](/docs/libraries/js), before it's sent to PostHog.

## Redacting information with the Web SDK

You can selectively remove properties from events before they're sent by initializing PostHog with a [`before_send`](/docs/libraries/js/usage#filter-events-before-send) hook. PostHog will pass the event object to the `before_send` function, where you can redact any information.

For example, you can create a `beforeSend.js` file and define your redaction logic there like this:

```js file=beforeSend.js
// beforeSend.js
// Define the properties you want to redact
const redactedProperties = ["url", "href", "pathname", "referrer", "referring_domain", "host", "user_agent"];

// Match property names against the defined list
function filterProperties(properties) {
  return Object.entries(properties).reduce((acc, [key, value]) => {
    // Keep feature flag properties, like $feature/new-url-bar
    const isFlag = key.startsWith("$feature/");
    if (!isFlag && redactedProperties.some(prop => key.includes(prop))) {
      acc[key] = null;
    } else {
      acc[key] = value;
    }
    return acc;
  }, {});
}

// Export the before send function
export const beforeSend = (event) => {
  if (!event) {
    return null;
  }

  event.properties = filterProperties(event.properties || {});

  // Skip GeoIP location enrichment for this event
  event.properties.$geoip_disable = true;

  // Person properties, only on events that set them
  if (event.$set) {
    event.$set = filterProperties(event.$set);
  }
  if (event.$set_once) {
    event.$set_once = filterProperties(event.$set_once);
  }

  return event;
};
```

Because the check matches part of a name, `url` also covers properties like `$session_entry_url` and `$initial_current_url`. It skips `$feature/` properties, so a flag key that contains one of these words still works.

Redacting these properties also empties the pages, paths, and referrers in [web analytics](/docs/web-analytics), and breaks insight filters and actions that match on URL.

Then, add your `before_send` function to your `posthog.init` call.

```js
import posthog from 'posthog-js'
import { beforeSend } from './beforeSend'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',  // usually 'https://us.i.posthog.com' or 'https://eu.i.posthog.com'
  defaults: '<ph_posthog_js_defaults>',
  before_send: beforeSend
})
```

This function only checks top-level property names. Some data carries URLs elsewhere:

- Session replay `$snapshot` events record the URL of each page. See [session replay privacy controls](/docs/session-replay/privacy).
- Heatmap `$$heatmap` events group their data by page URL.
- Web vitals `$web_vitals` events include the URL inside each metric's details.
- Autocapture `$autocapture` events include the `href` of clicked links in `$elements_chain`. Set `mask_all_element_attributes: true` in `posthog.init` to leave out element attributes.
- Feature flag requests send person properties for targeting, including `$initial_current_url`, `$initial_referrer`, and the properties you pass to `identify`. `before_send` doesn't run on these requests.

If the URL must never reach PostHog, turn off session replay, heatmaps, and web vitals autocapture. To stop feature flag requests too, set [`advanced_disable_flags: true`](/docs/libraries/js/1.x.x#property-advanced_disable_flags) in `posthog.init`. This also stops remote config from loading, so features you set up in PostHog settings only run if you turn them on in `posthog.init`.

## Hiding customer IP address

PostHog will use the client IP address found during an event capture request if an `$ip` isn't passed through `event.properties`. This means you can't simply redact the `$ip` property like other properties. Setting it to `null` in `before_send` still stores the request's IP. Instead, enable the [**Discard client IP data**](https://app.posthog.com/settings/environment-privacy#datacapture) toggle in **Settings** > **Project** > **Privacy**. When this is enabled, PostHog removes the IP address before it stores the event. Our [internal request logs](/docs/privacy/data-collection#ip-addresses-in-request-logs) still keep it for troubleshooting and security.

![PostHog privacy settings showing the IP data capture configuration section with the Discard client IP data toggle](https://res.cloudinary.com/dmukukwp6/image/upload/web_redact_properties_discard_ip_72862087ab.png)

PostHog still receives the IP with each request, so the [GeoIP transformation](/docs/data-pipelines/transformations/template-geoip) still adds location properties and the [bot detection transformation](/docs/data-pipelines/transformations/template-bot-detection) still uses it before the IP is dropped. The `beforeSend` function above sets `$geoip_disable` on every event, so GeoIP skips them. To stop location enrichment for events from other sources too, disable the GeoIP transformation in your project. To stop bot detection from checking the IP, disable the bot detection transformation. See [IP data capture](/docs/privacy/data-collection#ip-data-capture) for details.

## More privacy controls

PostHog offers a wide range of controls to limit data collection at different levels.

You can use the [Filter Properties transformation](/tutorials/property-filter) to filter out captured event properties **before ingestion**. This means the full events will still reach PostHog, but the filtered properties will not be stored.

You can also disable capturing for specific UI elements for [product analytics](/docs/product-analytics/privacy) and [session replay](/docs/session-replay/privacy).

## Further reading

- [Product analytics privacy controls](/docs/product-analytics/privacy)
- [Product analytics autocapture controls](/docs/product-analytics/autocapture)
- [Session replay privacy controls](/docs/session-replay/privacy)
- [AI observability privacy mode](/docs/ai-observability/privacy-mode)
- [Privacy compliance](/docs/privacy)
- [How to protect user privacy with the Filter Properties transformation](/tutorials/property-filter)