---
title: Debugging a Segment implementation
sidebar: Handbook
showTitle: true
---

A guide for teams that send data to PostHog through [Segment](/docs/libraries/segment), instead of or alongside our SDK. Customer-facing roles can send it to a customer's engineering team as is.

Some Segment setups produce data that looks like a PostHog problem: a high identified-events share, events missing from sessions, people located in a data center, or web analytics that look nearly empty. The checks below find the cause, which is usually in how Segment and PostHog are wired together.

> **Running example.** A team runs a web app. Their site loads Segment's Analytics.js and posthog-js, both through their own domain. Segment's classic PostHog destination forwards their browser events, their backend events from `@segment/analytics-node`, and the events from an email tool connected as a Segment source. In PostHog, nearly every event counts as identified, web analytics shows under 2% of their traffic, about one browser event in five has no session, thousands of people a day appear to live next to an AWS data center, and `$identify` is about 8% of their events. Each check below uses this setup.

## Start from the symptom

| What you see | Check |
| --- | --- |
| Nearly every event counts as identified | [1. Which library sent each event](#check-1-which-library-sent-each-event) |
| People located in a data center, or in cities you don't serve | [2. Where person locations come from](#check-2-where-person-locations-come-from) |
| Events missing from sessions, or replays that don't link to events | [3. Events carry a PostHog session ID](#check-3-events-carry-a-posthog-session-id) |
| Web analytics, paths or bounce rate look nearly empty | [4. Pageviews arrive as `$pageview`](#check-4-pageviews-arrive-as-pageview) |
| `$identify` or `$set` is more than about 5% of your events | [5. Where the `identify()` volume comes from](#check-5-where-the-identify-volume-comes-from) |
| Events missing for some visitors or page loads | [6. posthog-js actually starts](#check-6-posthog-js-actually-starts-and-when) |
| Every Segment event stopped at the same moment | [7. The project token changed](#check-7-the-project-token-changed) |
| Some events missing or duplicated | [8. Destination settings and middleware](#check-8-destination-settings-and-middleware) |

## How to work through this

The fastest way through these checks is to have a coding agent use your product in a browser, capture the network calls and page source, and compare what it saw with your event data in PostHog. The [PostHog MCP server](/docs/model-context-protocol) gives the agent your event data.

Most checks start with the same two steps: break your events down by `$lib`, and look at a raw event payload in the [activity tab](/docs/data/events).

> **For PostHog staff:** do the browser pass on the customer's product if you have a login. For their event data, connect the MCP server while logged in as them (see [using the MCP server while impersonating](/handbook/customer-success/handling-customer-issues#using-the-mcp-server-while-impersonating)), and only if their organization allows PostHog AI data processing.

## Check 1: Which library sent each event

- Break events down by `$lib`. posthog-js sends `web`, and the classic [Segment destination](https://www.twilio.com/docs/segment/connections/destinations/catalog/posthog) sends `Segment`. The newer Actions destination sets no `$lib`. If `$lib` doesn't separate them, look at a raw payload.
- The destination sends events from Segment's servers, so web events have no `$browser`, `$os`, `$device_type` or `$window_id` unless posthog-js adds them. Mobile events through the classic destination keep `$os` and `$device_type`.
- The classic destination adds Segment's context with a `segment_` prefix: `segment_userAgent` means a browser sent the event, `segment_library` names the Segment library, and `segment_ip` means Segment passed an IP.
- The classic destination doesn't set `$process_person_profile`, so its events are [identified events](/docs/data/anonymous-vs-identified-events#how-to-capture-anonymous-events) unless you add `$process_person_profile: false` yourself, or our `segment: window.analytics` setup adds it for anonymous visitors. That alone can explain a high identified-events share.

*Running example:* every Segment event is identified, and no event has `$browser`. Segment events with no browser properties are expected. Every event being identified is the classic destination's default.

## Check 2: Where person locations come from

- GeoIP uses the event's IP. Segment [fills in the visitor's IP](https://www.twilio.com/docs/segment/connections/spec/common#context-fields-automatically-collected) for browser sources, but server-side sources only send one if you set `context.ip`. Without it, PostHog uses the IP of the server that sent the event. That places people in a data center, and sets their initial location too if it's their first event.
- For server-side events with no user behind them, like email or webhook events, send [`$geoip_disable: true`](/docs/privacy/data-collection#location-data-when-ips-are-discarded). Alias calls and cloud sources like email tools can't carry it, so for those, [filter](/docs/data-pipelines/transformations#filtering) your project's GeoIP transformation to skip Segment events with no `segment_ip`. Don't filter on `segment_ip` alone, or posthog-js events lose GeoIP too.
- If you [proxy](/docs/advanced/proxy) Segment through your own domain, check that browser events don't all share the proxy's IP.

*Running example:* the browser events carry real IPs. The email source sends none, and about a quarter of the backend events have no `context.ip`, so the people behind them move to the city of Segment's servers. The fix is `context.ip` on user-driven backend events, `$geoip_disable: true` on the rest, and a GeoIP filter for the email events.

## Check 3: Events carry a PostHog session ID

- Events without a `$session_id` don't belong to any [session](/docs/data/sessions#how-does-posthog-define-a-session), so session analysis and [replay links](/docs/session-replay/troubleshooting#filtering-cant-find-my-custom-events) miss them. Segment doesn't add one.
- The fix is in our Segment docs: [load posthog-js next to Segment](/docs/libraries/segment#enabling-all-of-posthogs-features-via-segment) and pass `segment: window.analytics` to `posthog.init`. posthog-js then adds `$session_id`, `$window_id`, `$browser` and `$os` to Segment events sent after it starts. Some teams copy the session ID with their own middleware instead.
- Measure the share of browser events (with `segment_userAgent`) that have no `$session_id`. Server-side events usually have none, so counting them overstates the gap.
- `$session_id` without `$browser` usually means custom middleware, unless you strip `$browser` with [`filterProperties`](/docs/libraries/segment#filter-posthog-properties-sent-to-segment) or [`property_denylist`](/docs/libraries/js/config). Feature flag properties without a `$session_id` mean posthog-js state was available, but the session ID didn't come with the event.
- On `$identify` events, middleware can write the session ID into the identify traits, which arrive as `$set`. Look for `$set.$session_id`.

*Running example:* Segment events have `$session_id` but no `$browser`, so custom middleware copies the session ID. Counting browser events only, about 18% have no session. Most are identify calls, where the middleware writes the session ID into traits, and events sent before posthog-js was ready (see check 6).

## Check 4: Pageviews arrive as `$pageview`

- Our destination turns Segment [`page()` calls into `$pageview`](/docs/libraries/segment#sending-events-to-posthog). Some teams send a custom `track('page')` event instead. [Web analytics](/docs/web-analytics/start-here), paths and [bounce rate](/docs/web-analytics/dashboard#bounce-rate) only use `$pageview`, so they look nearly empty.
- If you switch, replace the custom event rather than sending both, and make sure the new `$pageview` events get a session ID.

*Running example:* page loads arrive as a custom `page` event, about 65 for every `$pageview`. Switching to `analytics.page()` brings web analytics up to their real traffic.

## Check 5: Where the `identify()` volume comes from

- If `$identify` or `$set` is more than about 5% of your events, something calls identify too often. Break both down by library, and by whether they have a session, before you change anything.
- Segment: every identify call with a user ID becomes an `$identify` event (without one, a `$set`), from the browser and from server-side libraries alike. Nothing skips repeats.
- posthog-js: a repeat `identify()` with the same properties is skipped only until the page reloads, so calling it with properties on every page load sends a `$set` each time. You only need to [call identify once per session](/docs/product-analytics/identify#1-call-identify-as-soon-as-youre-able-to). With the `segment: window.analytics` setup, posthog-js also calls `identify()` when Segment's user ID doesn't match PostHog's distinct ID.

*Running example:* Segment sends nearly all of the `$identify` events, several per user per day, from the browser and the backend. posthog-js sends about one per user. Calling `identify()` only on login or when traits change, and keeping the session ID out of traits, removes most of them.

## Check 6: posthog-js actually starts, and when

- Our Segment docs call `posthog.init` inside [`analytics.ready()`](https://www.twilio.com/docs/segment/connections/sources/catalog/libraries/website/javascript#ready). If one of your device-mode Segment destinations fails to load (an ad blocker, for example), `ready()` can fail to fire, and PostHog doesn't start on that page load. Load your site a few times, with and without an ad blocker.
- Some sites hold all analytics until the visitor's first scroll or click. Visitors who leave before that never reach PostHog, and the events sent at that moment can arrive without a session.
- Both tools are often proxied through your domain and bundled into your code. Search the network log for `/array/` (posthog-js) and `/v1/b`, `/v1/t`, `/v1/p` or `/v1/i` (Segment), or check local storage for a `ph_<token>_posthog` key. Searching for "posthog" or "segment" won't find them.

*Running example:* nothing loads until the first scroll or click. Then Segment flushes its queue before posthog-js has a session, so those events arrive without one.

## Check 7: The project token changed

- The destination authenticates with your [project token](/docs/settings/projects). If you regenerate it, the old one is revoked at once and the destination stops silently: our capture endpoint still returns success, so Segment doesn't retry. Everything sent between the change and the fix is lost, unless you use [Segment Replay](https://www.twilio.com/docs/segment/guides/what-is-replay) (Business plan).
- If all Segment events stop at once, check for a token change first. Add the Segment destination to the checklist you follow when you rotate tokens.

## Check 8: Destination settings and middleware

- You can turn PostHog off per event with the [`integrations` object](https://www.twilio.com/docs/segment/connections/sources/catalog/libraries/website/javascript#managing-data-flow-with-the-integrations-object) (`integrations: { PostHog: false }`), or limit events with [destination filters](https://www.twilio.com/docs/segment/connections/destinations/destination-filters) (Business plan) or the mappings on an Actions destination.
- [Source middleware](https://www.twilio.com/docs/segment/connections/sources/catalog/libraries/website/javascript/middleware#using-source-middlewares) can rewrite `integrations`, and Segment only skips a destination when its value is falsy, so a line like `PostHog || {}` turns PostHog back on. If events are missing or duplicated, read your Segment config and middleware.

## Checklist

| Check | What good looks like |
| --- | --- |
| Library | You know which events come from Segment and which from posthog-js |
| Identified | Anonymous visitors' Segment events set `$process_person_profile: false` |
| Location | Server-side events carry `context.ip` or `$geoip_disable: true` |
| Sessions | Few browser events lack a `$session_id` |
| Pageviews | Page loads arrive as `$pageview`, not a custom event |
| Identify | `$identify` and `$set` stay under about 5% of events |
| Startup | posthog-js starts on every page load, before Segment sends its queue |
| Token | The Segment destination is on your token rotation checklist |
| Routing | No `integrations` value or middleware drops or re-enables PostHog by mistake |

For setup, see our [Segment docs](/docs/libraries/segment), Segment's [PostHog destination docs](https://www.twilio.com/docs/segment/connections/destinations/catalog/posthog) and our [CDP integration guide](/docs/advanced/cdp).

## The one-line version

Break your events down by `$lib`, measure session IDs on browser events only, and check the IP, pageview and identify paths before you blame Segment or PostHog.
