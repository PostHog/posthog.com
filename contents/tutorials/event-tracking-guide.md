---
title: Complete guide to event tracking
sidebar: Docs
showTitle: true
author: ['ian-vanagas', 'yakko-majuri']
date: 2026-12-10
seo:
  metaTitle: How to track events with autocapture and custom events
  metaDescription: Learn how to track events with PostHog. Set up autocapture, send custom events from your server, identify users, and add person and group properties.
tags: ['actions', 'events', 'product os', 'product analytics']
---

Event tracking is the first step in improving your product. It enables you to understand how users are interacting with your app by capturing interaction and behavioral data. This helps you figure out how best to improve it.

At PostHog, we offer two ways to track events: [autocapture](/docs/product-analytics/autocapture) and [custom events](/docs/product-analytics/capture-events). This tutorial addresses both, starting by walking through autocapture setup, then diving deeper into custom events, and finally refining those custom events to capture the data you need.

## Setting up autocapture

Unlike other tools, PostHog doesn't require you to pre-define or set up events. We can autocapture them for you. This makes it easy to start capturing data like pageviews, clicks, and form submissions.

The fastest way to set up autocapture is to run the [AI wizard](/docs/ai-engineering/ai-wizard) in your project directory. It detects your framework, installs PostHog, and configures your app:

<WizardCommand />

If you aren't using a framework, copy the snippet below and paste it into your site’s HTML in the `<head>` tags. This should be an HTML page that acts as a base or template page (with other scripts your page loads) to ensure all possible events are captured.

```html
<script>
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  posthog.init('<ph_project_token>', {
    api_host: '<ph_client_api_host>',
    defaults: '<ph_posthog_js_defaults>',
  })
</script>
```

> **Alternative**: Alternatively, you can install one of the SDKs such as [JavaScript Web](/docs/libraries/js), [React](/docs/libraries/react), or [React Native](/docs/libraries/react-native).

Once set up, this autocaptures events like pageviews, clicks, change of inputs, or submission of **`a`**, **`button`**, **`form`**, **`input`**, **`select`**, **`textarea`**, and **`label`** tags. Those events flow automatically into PostHog for you to see and analyze.

Autocapture can also capture page leaves, rage clicks, dead clicks, clipboard actions, and heatmap data. You can learn more about this in the [autocapture docs](/docs/product-analytics/autocapture).

## Autocapture’s limitations

Although autocapture is a great way to get started, it can be limiting for more advanced event tracking. This is for four reasons:

1. **Lack of signal**. Since autocapture captures everything, it can be difficult to know what events matter, especially for high-traffic sites and apps. You need to have an idea of what you care about and then use filters, [actions](/docs/data/actions), and [insights](/docs/product-analytics/insights) to focus on it. The [web analytics dashboard](/docs/web-analytics/dashboard) does this well.

2. **Client-side only**. Autocapture only works in the client, like your website or mobile app. It doesn't capture events from your server.

3. **Customization**. Although it is possible to [add properties to autocapture](/docs/product-analytics/autocapture#capturing-additional-properties-in-autocapture-events), getting exactly the data you want at the exact moment you want requires customization.

4. **Pageviews rely on navigation events**. Without the `defaults` option, pageviews are only captured on page loads, so they miss navigation in [single-page apps (SPAs)](/tutorials/single-page-app-pageviews). The `defaults` option in the snippet above sets `capture_pageview` to `history_change`, which uses the [history API](https://developer.mozilla.org/en-US/docs/Web/API/History_API) to capture a pageview when the URL path changes. It doesn't capture a pageview when only the query string or hash changes.

## Setting up custom events

In addition to autocapture, PostHog enables you to set up custom events in your product. This enables you to capture whatever data you want wherever in your codebase. This ensures correct and comprehensive event tracking.

To set up custom events, first you need to install the SDK for the language you are using. We have built SDKs for a range of languages and frameworks including [Node](/docs/libraries/node), [Python](/docs/libraries/python), [iOS](/docs/libraries/ios), [Android](/docs/libraries/android), and more. You can even use our [event capture API](/docs/api/capture) directly.

For example, with Python (and frameworks like [Django](/docs/libraries/django) or [Flask](/docs/libraries/flask)), setting up custom events starts with installing the PostHog with `pip` (or your package manager of choice).

```bash
pip install "posthog>=8,<9"
```

Second, with the SDK you chose, you need to configure PostHog. This includes adding your project token and host. You can get these in [your project settings](https://app.posthog.com/settings/project).

```python
from posthog import Posthog

posthog = Posthog('<ph_project_token>', host='<ph_client_api_host>')
```

Third, once the SDK is installed and configured, you can capture events by calling library methods with the event name, user distinct ID, and properties. For example, in Python a capture call might look like this:

```python
def movie_played(user_id, movie):
    posthog.capture(
        'movie_played',
        distinct_id=user_id,
        properties={
            'movie_id': movie.id,
            'category': movie.category
        }
    )
```

Adding more of these capture calls in the right places in your codebase creates a flow of event tracking data into PostHog.

![PostHog activity view showing a custom movie_played event next to autocaptured pageview, click, and change events](https://res.cloudinary.com/dmukukwp6/image/upload/event_tracking_guide_autocapture_custom_events_3d3cffedd3.png)

## Getting custom events right

Once you send some custom events, it's time to refine those events to capture the data you want. Getting this right requires multiple steps:

1. Start with your product goals, which inform what data is needed about users and their behavior.

2. Ensure data is accessible in the right places in your codebase. This might require writing helper functions for access or formatting the data correctly.

3. Ensure captured data is being captured successfully and in the right format.

To make sure your data is correct and useful, there are few areas you should pay attention to:

### 1. Identifying users

To best capture data about users, you must understand who they are.

Every event you capture must have a user distinct ID. The JavaScript Web snippet and SDK handle this for you. With server-side SDKs, pass one with each event, or the event isn't linked to a person. Use a stable ID from your database, like a user ID or UUID, and send details like email as person properties instead.

To connect the anonymous distinct ID the JavaScript Web SDK creates with a user distinct ID you created, you can use the [`identify`](/docs/product-analytics/identify) method:

```js
function loginRequest(user) {
  return authUser(user)
    .then(authorizedUser => {
      posthog.identify(authorizedUser.id, { email: authorizedUser.email })
    })
}
```

Identifying users enables you to track users across sessions and devices as well as use [person profiles and properties](/docs/product-analytics/person-properties) in your analysis.

![PostHog person profile identified as usr_7f3a9c with a merged anonymous ID and email, location, and referred_by person properties](https://res.cloudinary.com/dmukukwp6/image/upload/event_tracking_guide_person_profile_aa211ff39d.png)

### 2. Properties

Properties are additional data added to events. They are used to segment users, filter events, break down event data, and more.

Properties are sent along with the distinct ID and event. They can include as much data as you like. Common [data formats](/docs/data/events#event-properties) such as booleans, dates, numbers, and more can be handled and utilized within PostHog to filter or adjust data when analyzing.

<MultiLanguage>

```js
posthog.capture('movie_played', {
  movie_id: '123',
  category: 'romcom'
})
```

```python
posthog.capture(
  'movie_played',
  distinct_id='distinct_id_of_your_user',
  properties={
    'movie_id': '123',
    'category': 'romcom'
  }
)
```

```node
client.capture({
  distinctId: 'distinct_id_of_your_user',
  event: 'movie_played',
  properties: {
    movie_id: '123',
    category: 'romcom'
  }
})
```

```php
PostHog::capture([
  'distinctId' => 'distinct_id_of_your_user',
  'event' => 'movie_played',
  'properties' => [
    'movie_id' => '123',
    'category' => 'romcom'
  ]
]);
```

```ruby
posthog.capture({
  distinct_id: 'distinct_id_of_your_user',
  event: 'movie_played',
  properties: {
    movie_id: '123',
    category: 'romcom'
  }
})
```

```go
client.Enqueue(posthog.Capture{
  DistinctId: "distinct_id_of_your_user",
  Event:      "movie_played",
  Properties: posthog.NewProperties().
    Set("movie_id", "123").
    Set("category", "romcom"),
})
```

</MultiLanguage>

Properties can also be set for individual users using the `$set` and `$set_once` properties. [Person properties](/docs/product-analytics/person-properties) enable you to connect data to the person rather than the event. It also enables permanent user data to be stored across events, and not have to be recreated in each event capture call. Once a person property is `$set_once` it can’t be changed by calling `$set_once` again. In the JavaScript Web and Node SDKs, use `setPersonProperties`. In the JavaScript Web SDK, it also creates a person profile for anonymous users. For example:

<MultiLanguage>

```js
posthog.setPersonProperties(
  { location: 'London' }, // $set properties
  { referred_by: 'some ID' } // $set_once properties
)
```

```python
posthog.capture(
  'movie_played',
  distinct_id='distinct_id_of_your_user',
  properties={
    '$set': { 'location': 'London' },
    '$set_once': { 'referred_by': 'some ID' }
  }
)
```

```node
client.setPersonProperties({
  distinctId: 'distinct_id_of_your_user',
  properties: { location: 'London' }, // $set properties
  propertiesOnce: { referred_by: 'some ID' } // $set_once properties
})
```

```php
PostHog::capture([
  'distinctId' => 'distinct_id_of_your_user',
  'event' => 'movie_played',
  'properties' => [
    '$set' => [
      'location' => 'London'
    ],
    '$set_once' => [
      'referred_by' => 'some ID'
    ]
  ]
]);
```

```ruby
posthog.capture({
  distinct_id: 'distinct_id_of_your_user',
  event: 'movie_played',
  properties: {
    '$set': { location: 'London' },
    '$set_once': { referred_by: 'some ID' }
  }
})
```

```go
client.Enqueue(posthog.Capture{
  DistinctId: "distinct_id_of_your_user",
  Event:      "movie_played",
  Properties: posthog.NewProperties().
    Set("$set", map[string]interface{}{"location": "London"}).
    Set("$set_once", map[string]interface{}{"referred_by": "some ID"}),
})
```

</MultiLanguage>

### 3. Group event tracking

PostHog provides the ability to aggregate events by groups. [Groups](/docs/product-analytics/group-analytics) enable you to track events and properties at the entity level like a company, organization, or project. This enables you to do analysis like unique organization aggregations. Group analytics is a [paid add-on](/docs/product-analytics/group-analytics#billing): once you enable it, billing applies to all identified events in your project.

In our JavaScript Web snippet and SDK, you can call the `group` method and all subsequent events will be associated with that group. Server-side SDKs and the API require you to pass group data with each event. If the group doesn't exist yet, create it first with the SDK's group identify method, such as `group_identify` in Python or `groupIdentify` in Node (see the [group analytics docs](/docs/product-analytics/group-analytics#set-up-group-analytics)).

<MultiLanguage>

```js
// All subsequent events will be associated with company `id:5`
posthog.group('company', 'id:5')
posthog.capture('some_event')
```

```python
posthog.capture(
  'some_event',
  distinct_id='distinct_id_of_your_user',
  groups={'company': 'id:5'}
)
```

```node
client.capture({
  distinctId: 'distinct_id_of_your_user',
  event: 'some_event',
  groups: { company: 'id:5' }
})
```

```php
PostHog::capture([
  'distinctId' => 'distinct_id_of_your_user',
  'event' => 'some_event',
  '$groups' => ['company' => 'id:5']
]);
```

```ruby
posthog.capture({
  distinct_id: 'distinct_id_of_your_user',
  event: 'some_event',
  groups: { company: 'id:5' }
})
```

```go
client.Enqueue(posthog.Capture{
  DistinctId: "distinct_id_of_your_user",
  Event:      "some_event",
  Groups: posthog.NewGroups().
    Set("company", "id:5"),
})
```

```segment
analytics.track('some_event', {
  $groups: { company: 'id:5' }
})
```

</MultiLanguage>

## Further reading

- [What to do after installing PostHog in 5 steps](/tutorials/next-steps-after-installing)
- [Product analytics best practices](/docs/product-analytics/best-practices)
- [What engineers get wrong about analytics](/newsletter/misconceptions-about-analytics)

<NewsletterForm />
