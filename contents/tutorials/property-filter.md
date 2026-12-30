---
title: How to protect user privacy with the Filter Properties transformation
sidebar: Docs
showTitle: true
author:
  - lukas-smith
tags:
  - apps
  - configuration
  - data management
  - product os
date: 2024-12-09
---

When collecting data with PostHog, you may want to avoid collecting certain properties for privacy reasons. For example, you may want to ensure you never collect IP addresses or exact locations.

That's where the [Filter Properties transformation](/docs/data-pipelines/transformations/template-filter-properties), which was created by the team at [Witty Works](https://www.witty.works/), comes in. It gives you fine-grained control over which properties are kept or discarded from your events, helping you balance data collection needs with privacy requirements. Here's how to use it.

> **Note:** If you prefer not to use the Filter Properties transformation, you can also filter properties by using the `before_send` configuration option when initializing the PostHog client. See the [property sanitization docs](/docs/product-analytics/privacy#sanitize-properties-on-the-client) for more details.

## Set up the Filter Properties transformation

1. Open [**Event ingestion**](https://app.posthog.com/event-ingestion?section=transformations) and click [**New event transformation**](https://app.posthog.com/event-ingestion?section=transformations&action=new).
2. Search for **Filter Properties** and select it.
3. In **Properties to filter**, enter a comma-separated list of property names, such as `foo,bar,baz`.
4. Test the transformation and check that the selected properties are set to `null`. Click **Create & enable**.

## List of default PostHog properties

Below is a list of some of the properties that PostHog captures by default. You can see the full list of properties that PostHog captures by default in [GitHub](https://github.com/PostHog/posthog-js/blob/main/packages/browser-common/src/utils/event-utils.ts). 

Note that PostHog's default properties begin with `$`, so you'll need to include this when adding them to the Filter Properties transformation. For example, `$ip,$os`.

| Name                        | Key                      | Example value                  |
|-----------------------------|--------------------------|--------------------------------|
| Timestamp                   | `$timestamp`             | `2024-05-29T17:32:07.202Z`     |
| OS                          | `$os`                    | `Mac OS X`                     |
| OS Version                  | `$os_version`            | `10.15.7`                      |
| Browser                     | `$browser`               | `Chrome`                       |
| Browser Version             | `$browser_version`       | `125`                          |
| Device Type                 | `$device_type`           | `Desktop`                      |
| Current URL                 | `$current_url`           | `https://example.com/page`     |
| Host                        | `$host`                  | `example.com`                  |
| Path Name                   | `$pathname`              | `/page`                        |
| Screen Height               | `$screen_height`         | `1080`                         |
| Screen Width                | `$screen_width`          | `1920`                         |
| Viewport Height             | `$viewport_height`       | `950`                          |
| Viewport Width              | `$viewport_width`        | `1903`                         |
| Library                     | `$lib`                   | `web`                          |
| Library Version             | `$lib_version`           | `1.31.0`                       |
| Search Engine               | `$search_engine`         | `google`                       |
| Referrer URL                | `$referrer`              | `https://google.com`           |
| Referring Domain            | `$referring_domain`      | `www.google.com`               |
| Active Feature Flags        | `$active_feature_flags`  | `['beta_feature']`             |
| Event Type                  | `$event_type`            | `click`                        |
| UTM Source                  | `$utm_source`            | `newsletter`                   |
| UTM Medium                  | `$utm_medium`            | `email`                        |
| UTM Campaign                | `$utm_campaign`          | `product_launch`               |
| UTM Term                    | `$utm_term`              | `new+product`                  |
| UTM Content                 | `$utm_content`           | `logolink`                     |
| Google Click ID             | `$gclid`                 | `TeSter-123`                   |
| Google Ads Source           | `$gad_source`            | `google_ads`                   |
| Google Search Ads 360 Click | `$gclsrc`                | `dsa`                          |
| Google DoubleClick Click ID | `$dclid`                 | `testDclid123`                 |
| Google Web-to-app Measure   | `$wbraid`                | `testWbraid123`                |
| Google App-to-web Measure   | `$gbraid`                | `testGbraid123`                |
| Facebook Click ID           | `$fbclid`                | `testFbclid123`                |
| Microsoft Click ID          | `$msclkid`               | `testMsclkid123`               |
| Twitter Click ID            | `$twclid`                | `testTwclid123`                |
| LinkedIn Ad Tracking ID     | `$la_fat_id`             | `testLaFatId123`               |
| Mailchimp Campaign ID       | `$mc_cid`                | `testMcCid123`                 |
| Instagram Share Id          | `$igshid`                | `testIgshid123`                |
| TikTok Click ID             | `$ttclid`                | `testTtclid123`                |
| Plugins Succeeded           | `$plugins_succeeded`     | `['GeoIP (56578)']`            |
| Plugins Failed              | `$plugins_failed`        | `['plugin3']`                  |
| Plugins Deferred            | `$plugins_deferred`      | `['plugin4']`                  |
| IP Address                  | `$ip`                    | `192.168.1.1`                  |

### Filtering GeoIP properties

PostHog enriches events based on IP addresses, with the [GeoIP transformation](https://app.posthog.com/event-ingestion?section=transformations&search=GeoIP). You can disable GeoIP or use **Filter Properties** to remove specific location properties.

The current list of GeoIP properties is shown below. For the most up-to-date list, see the [source code](https://github.com/PostHog/posthog-plugin-geoip).

- `$geoip_city_name`
- `$geoip_country_name`
- `$geoip_country_code`
- `$geoip_continent_name`
- `$geoip_continent_code`
- `$geoip_latitude`
- `$geoip_longitude`
- `$geoip_time_zone`
- `$geoip_subdivision_1_code`
- `$geoip_subdivision_1_name`
- `$geoip_subdivision_2_code`
- `$geoip_subdivision_2_name`
- `$geoip_subdivision_3_code`
- `$geoip_subdivision_3_name`

## Configure the order of event transformations

PostHog runs transformations in order. For example, if another transformation needs a property you want to remove, run **Filter Properties** after it.

1. Open [**Event transformations**](https://app.posthog.com/event-ingestion?section=transformations) and clear any search.
2. Click a number in the **Prio** column.
3. Drag the transformations into place and click **Save order**.

## Further reading

- [Filter Properties transformation docs](/docs/data-pipelines/transformations/template-filter-properties)
- [GeoIP enrichment docs](/docs/data-pipelines/transformations/template-geoip)
- [Product analytics privacy controls docs](/docs/product-analytics/privacy)
