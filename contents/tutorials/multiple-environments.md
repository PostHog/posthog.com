---
title: >-
  How to setup PostHog for multiple environments (development, staging,
  production)
sidebar: Docs
showTitle: true
author:
  - ian-vanagas
date: 2026-12-18
seo:
  metaTitle: How to use PostHog in development, staging, and production
  metaDescription: Keep development and staging data out of production in PostHog. Use separate projects, opt out of capturing on localhost, and filter out internal users.
featuredTutorial: false
tags:
  - configuration
  - product os
---

import {ProductScreenshot} from 'components/ProductScreenshot'

Many teams use multiple environments to split up their code, such as development, staging, and production. This ensures changes in one environment don’t affect another, helps teams test before release, and increases the quality of code that reaches end users.

Using multiple environments requires splitting the data from each of them. If not, development and staging data combine with production data and can cause inaccuracy and issues. This tutorial goes over how to prevent those issues by setting up PostHog for use in multiple environments.

## Using multiple projects

The best practice for using PostHog across multiple environments is to use multiple projects. This enables developers to test [event capture](/docs/product-analytics/capture-events), [session replays](/docs/session-replay), and [feature flags](/docs/feature-flags) without polluting the data in production.

To create a new project, in [PostHog](https://app.posthog.com/), click your project name at the top left, then click the **+** next to **Project**. Be sure to name your project to make it clear it is not production, like `development` or `staging`.

![PostHog project menu open, showing the project switcher](https://res.cloudinary.com/dmukukwp6/image/upload/multiple_environments_new_project_f38f7f1917.png)

The free plan includes one project, so you need a paid plan to create separate development and staging projects. Usage from every project in your organization counts toward one bill and one free allowance. To keep each app's projects together in the project switcher, add them to a [project group](/docs/settings/projects#grouping-projects).

Creating a new project takes you through the setup flow again and gives you a new project token. You can keep your old token for production, and add the new one in the relevant environment. You'll likely need [environment variables](https://medium.com/chingu/an-introduction-to-environment-variables-and-how-to-use-them-f602f66d15fa) for this (like a `.env` file) if you haven't set those up. Initializing PostHog with a different project token in each environment connects them to a different project.

If you build something in one project that you want in another, you can copy it instead of recreating it. You can copy [dashboards](/docs/product-analytics/dashboards#copying-dashboards-and-templates-between-projects), [insights](/docs/product-analytics/insights#copying-insights-to-another-project), [experiments](/docs/experiments/managing-lifecycle#to-another-project), [feature flags](/docs/feature-flags/multi-project-feature-flags), [actions](/docs/data/actions#copying-an-action-to-another-project), [cohorts](/docs/data/cohorts#copying-a-cohort-to-another-project), [surveys](/docs/surveys/creating-surveys#copying-a-survey-to-another-project), and [early access features](/docs/feature-flags/early-access-feature-management#copying-a-feature-to-another-project) to another project in the same organization. Open the resource and click **Copy to another project**. Feature flags use the **Projects** tab instead, as described below.

### Feature flags with multiple projects

Sometimes, you may want to use the same feature flag keys across different PostHog projects. For example, when you're testing a new feature in staging before releasing to production. In this case, PostHog makes it easy to copy and sync feature flags across projects.

To copy or update a flag in another project:

1. Navigate to the [feature flag](https://app.posthog.com/feature_flags) you want to copy.
2. Select the **Projects** tab.
3. Under **Destination project**, select the project you want to copy the flag to.
4. **Optional:** Check **Copy schedules** to include pending [scheduled changes](/docs/feature-flags/scheduled-flag-changes), or **Copy as disabled** to copy the flag without turning it on.
5. Click **Copy** or **Update** – this depends on whether the flag already exists in the target project.
6. View the table at the bottom to see the newly created or updated flag.

To copy several flags at once, select them in the [feature flags list](https://app.posthog.com/feature_flags) and click **Copy to projects**.

<ProductScreenshot
    imageLight="https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/docs/feature-flags/multi-project-feature-flags-light.png"
    imageDark="https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/docs/feature-flags/multi-project-feature-flags-dark.png"
    alt="Multi-project feature flags" 
    classes="rounded"
/>

## Conditional initialization

### Opt out of capturing on initialization

Another way to split up projects is by changing how you initialize PostHog based on the environment. For example, if you didn’t want to track your development environment at all, opt out of capturing by default there:

```js
const isDevelopment = process.env.NODE_ENV === 'development'

posthog.init('<ph_project_token>', {
  api_host: '<ph_client_api_host>',
  defaults: '<ph_posthog_js_defaults>',
  opt_out_capturing_by_default: isDevelopment,
})
```

When `opt_out_capturing_by_default` is `true`, PostHog doesn't send events or session replays from the start. Feature flags still load, so you can test them in development. You can see the full list of config options in [our JavaScript docs](/docs/libraries/js/config).

`NODE_ENV` is `development` when you run your dev server, and `production` in any deployment, including staging. To skip staging too, set your own environment variable in each environment and check it instead. Your bundler only includes variables with a set prefix in browser code, such as `NEXT_PUBLIC_` in Next.js or `VITE_` in Vite. For example, set `NEXT_PUBLIC_APP_ENV` to `staging` on your staging site, and set `opt_out_capturing_by_default` to `process.env.NEXT_PUBLIC_APP_ENV !== 'production'`.

If you use [cookieless tracking](/docs/privacy/data-collection#cookieless-tracking) with `cookieless_mode: 'on_reject'`, don't set `opt_out_capturing_by_default` to `true`: PostHog then treats a visitor who hasn't made a choice as opted out and sends cookieless events right away.

`opt_out_capturing_by_default` only applies when the browser has no saved choice. If you called `opt_in_capturing()` in that browser before, for example by accepting your own cookie banner, PostHog keeps capturing there. Call `posthog.clear_opt_in_out_capturing()` to reset it.

### Opt out of capturing based on URL

Another popular option is checking if the hostname is `localhost` or `127.0.0.1` (local IP) and opting out of capturing if so. If you were using the HTML snippet, this would look like:

```html
<script>
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init('<ph_project_token>', {
        api_host: '<ph_client_api_host>',
        defaults: '<ph_posthog_js_defaults>',
        opt_out_capturing_by_default: ['localhost', '127.0.0.1'].includes(window.location.hostname),
    })
</script>
```

Add your own staging hostnames to the list. For preview URLs that change with each deploy, check the end of the hostname instead, such as `window.location.hostname.endsWith('.vercel.app')`.

Set this in the `init` config rather than calling `opt_out_capturing()` after `init`. PostHog can send an event before that call runs.

Setting this up correctly prevents capturing non-production event data. It enables you to continue using the same insights, feature flags, and other PostHog tools in development and staging because you only use a single project for all your data.

## Filtering internal and test users

The previous options capture data to separate projects or don’t capture data at all, but there is another option. This is to capture data normally and filter internal users from your analysis.

PostHog provides a toggle to filter internal users (as defined by you) from your analysis and visualization. To set this up, go to your project's [Customization settings](https://app.posthog.com/settings/project-customization#internal-user-filtering) and scroll down to **Filter out internal and test users**. Here you can add filters to identify your internal users and events so that they can be removed from insights. This could include filters like: 

- `email does not contain @yourcompany.com`
- `host is not staging.yourapp.com`
- `environment is not development` (if you add an `environment` property to every event with [`posthog.register()`](/docs/libraries/js/usage#attach-global-properties))

New projects already include a filter that excludes the **Internal / Test users** [cohort](/docs/data/cohorts). With `defaults` set to `2026-01-30` or later, the JavaScript SDK adds visitors on `localhost` and `127.0.0.1` to this cohort automatically. See our tutorial on [filtering internal users](/tutorials/filter-internal-users) for more.

You can automatically enable filtering in all new [insights](/docs/product-analytics/insights) with the **Enable this filter on all new insights** toggle, or enable it manually on each insight. To change the insights you already have, click **Turn on for existing insights**.

> **Note:** Filtering internal and test users does not prevent the capture of data from these users and they still show up in [Activity](https://app.posthog.com/activity/events).

## Further reading

- [How to capture fewer unwanted events](/tutorials/fewer-unwanted-events)
- [What to do after installing PostHog in 5 steps](/tutorials/next-steps-after-installing)
- [Setting up Django analytics, feature flags, and more](/tutorials/django-analytics)

<NewsletterForm />