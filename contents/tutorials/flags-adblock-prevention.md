---
title: How to prevent feature flags from being blocked
sidebar: Docs
showTitle: true
date: 2026-12-16
seo:
  metaTitle: How to stop ad blockers from blocking PostHog feature flags
  metaDescription: Keep PostHog feature flags working when ad blockers block analytics. Route flag requests through a reverse proxy and a dedicated flags_api_host.
author:
  - dustin-byrne
tags:
  - feature flags
  - configuration
---

Ad blockers can occasionally interfere with feature flag functionality by blocking requests to PostHog. This guide explains what steps you can take to ensure your feature flags are not affected.

## How you can prevent blocking

The most effective approach is to [set up a reverse proxy](/docs/advanced/proxy) that routes all PostHog requests (both analytics and feature flags) through your own domain. This significantly reduces the risk of ad blockers interfering with your feature flags, since requests appear to come from your own domain rather than a third-party analytics service. The quickest option is PostHog's [managed reverse proxy](/docs/advanced/proxy/managed-reverse-proxy), which you set up in PostHog with one DNS record.

This approach is useful whether you're proactively protecting critical feature flags or responding to blocking issues.

For flags that must work even when every PostHog request is blocked, evaluate them on your server and [bootstrap](/docs/feature-flags/bootstrapping) the values into the client. The browser then has the flag values without a request to PostHog.

### Using a dedicated feature flag reverse proxy

In rare cases where your own reverse proxy has been added to a block list, you can add an additional layer of protection by routing feature flag requests to a completely separate endpoint from your analytics traffic.

The PostHog browser client (`posthog-js` 1.288.0 or later) supports a [`flags_api_host`](/docs/libraries/js/1.x.x#property-flags_api_host) configuration option for this purpose.

> **Important**: PostHog Cloud doesn't have a separate domain for feature flags. Both `api_host` and `flags_api_host` must point to [reverse proxies](/docs/advanced/proxy) on your own domain(s).

Separating feature flag requests from analytics provides several benefits:

- **Logical distinction**: Feature flags control application behavior, while analytics tracks user actions. Routing them separately reflects their different purposes.
- **Reduced blocking risk**: If your general reverse proxy is blocked, feature flag requests routed through a dedicated proxy can continue working independently.
- **Independent control**: You can apply different routing strategies, caching rules, or monitoring to each type of request.

### Configuration

First, [set up two reverse proxies](/docs/advanced/proxy) on separate subdomains, such as `e.yourdomain.com` and `f.yourdomain.com`, each proxying to PostHog Cloud. You can create each one as a [managed reverse proxy](/docs/advanced/proxy/managed-reverse-proxy) or [deploy your own](/docs/advanced/proxy#deploy-your-own-proxy).

If you deploy your own proxy, you can also use one subdomain with a separate path for flags, such as `flags_api_host: 'https://e.yourdomain.com/f'`. Your proxy must remove the `/f` prefix before it forwards the request. This doesn't help if a block list has the whole subdomain.

Choose neutral subdomain names. Ad blockers target words like `analytics`, `tracking`, `telemetry`, `posthog`, and `ph`.

> **Note:** Some DNS-level blockers, like NextDNS and Pi-hole, follow a subdomain's CNAME record to find where it points. Every managed reverse proxy points to PostHog's proxy domain, so these blockers can block both of your managed proxies at once. To protect flags from them, [deploy your own proxy](/docs/advanced/proxy#deploy-your-own-proxy) for `flags_api_host`. See [DNS uncloaking](/docs/advanced/proxy#what-about-dns-uncloaking) for more.

Then add `flags_api_host` to your existing `posthog.init()` call:

```js
posthog.init('<ph_project_token>', {
    api_host: 'https://e.yourdomain.com',       // Proxy for events and recordings
    flags_api_host: 'https://f.yourdomain.com', // Proxy for feature flags only
    ui_host: 'https://us.posthog.com',          // PostHog app URL, or https://eu.posthog.com for EU Cloud
})
```

With this configuration:
- All feature flag evaluation requests (to the `/flags` endpoint) use `flags_api_host`
- All other requests (events, session recordings, remote config, and SDK scripts) use `api_host`
- Both proxies forward their requests to PostHog Cloud

If you install `posthog-js` as a package and an ad blocker blocks `api_host` but not `flags_api_host`, your flags still evaluate. PostHog doesn't receive events from that user, though. This includes the `$feature_flag_called` events that [experiments use to count exposures](/docs/experiments/exposures). The [HTML snippet](/docs/getting-started/install?tab=snippet) loads the SDK itself from `api_host`, so if `api_host` is blocked, the SDK doesn't load and flags don't evaluate.

### Verifying your setup

After configuration, make sure your project has at least one active feature flag. Otherwise, the SDK doesn't request flags. Then check your browser's network tab to confirm requests are routing correctly:

1. Feature flag requests should go to `f.yourdomain.com/flags/`
2. Event requests should go to `e.yourdomain.com/e/` or `e.yourdomain.com/i/v0/e/`

If flags aren't being routed to the correct endpoint, double check your client initialization to make sure `flags_api_host` is being set properly.

## Related resources

- [Deploying a reverse proxy](/docs/advanced/proxy)
- [Managed reverse proxy](/docs/advanced/proxy/managed-reverse-proxy)
- [Feature flag troubleshooting](/docs/feature-flags/troubleshooting#why-is-my-feature-flag-not-working-as-expected)
- [JavaScript configuration options](/docs/libraries/js/config#route-through-a-proxy)
