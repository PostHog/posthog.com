---
title: JS snippets
sidebarTitle: Overview
sidebar: Docs
showTitle: true
---


JS snippets enable you to easily add functionality to your site without extra code. They are injected through the `posthog-js` library or snippet and can be used to show content or banners on your site.

## Enabling snippets

Head to the [**Web scripts** page](https://app.posthog.com/web-scripts). Here you can install official PostHog snippets by clicking **+ New Web script**.

JS snippets run on your pages with the same access as your own code. Anyone who can edit web scripts in your project can change that code without a deploy. Leave `opt_in_site_apps` off on pages that handle payment details or other sensitive input. See [securely install the JavaScript SDK](/docs/libraries/js/security#pin-and-update-sdk-versions).

## Available JS snippets

| Snippet | Description |
|-----|-------------|
| [Notification bar](/docs/js-snippets/notification-bar) | Display a customised banner on your site to notify users about events such as product releases, sales, and events. |
| [Pineapple mode](/docs/js-snippets/pineapple-mode) | Rain pineapples all over your product or website. Yes, really. |
