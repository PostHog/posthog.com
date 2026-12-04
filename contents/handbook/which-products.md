---
title: Deciding which products we build
sidebar: Handbook
showTitle: true
---
Providing all the tools in one is a core part of our strategy.

Shipping them in the right order is key to a fast return on investment from every new product.

## Our product priorities

PostHog overall does two things, and in this order:

1. We collect customer data.
2. We put that data to use.

Our primary emphasis should be making sure we collect every type of data for our customers: user data, application data, business data, and agent data.

Our secondary emphasis should be on putting that data to use.

Putting the data to use is where customers see the value, so those products should probably get more attention from a marketing standpoint. But when it comes to our product strategy, we can't do anything with data unless we are collecting the data. So collecting is higher on our internal list of product priorities.

### The types of data we collect

- **User data**
  - Events
  - Replays
  - Persons
- **Application data**
  - Logs
  - Metrics
  - Errors
- **Business data**
  - Data collected in other products (including prod DBs) pulled in via [warehouse sources](/docs/data-pipelines/sources)
- **Agent data**
  - AI Observability events
  - MCP analytics events

Yes, agent data can be thought of as user data or application data or some mix of the two. But, it's an important category of data that we need to make sure we collect, so it's a pillar of its own. Some data types can also fit more than one category - for example, you can get errors, logs, and metrics from the browser, and events from backend SDKs.

These categories are somewhat distinct from the actual data structures we use. The data structures we use are limited to events, replays, persons, logs, metrics, and warehouse sources. Everything we build should be built on top of one of these data structures. Any new data type that isn't built on top of these needs to be a conscious decision that involves the <SmallTeam slug="blitzscale">Blitzscale team</SmallTeam>.

Collecting each of these data types should be seen as our primary emphasis by showing them and their status very visibly in the UI, recommending it via MCP, suggesting via email, etc.

Ownership of making sure data types get collected:

- **UI** - <SmallTeam slug="growth" />, with guidance from <SmallTeam slug="platform-ux" />
- **MCP responses** - <SmallTeam slug="growth" />, with help from <SmallTeam slug="context-and-mcp" /> for structural things if needed
- **Email** - marketing

### Everything else

Everything else we do is secondary and falls into three categories: puts data to use, is "data-adjacent," or doesn't use data.

**Puts data to use:** user-defined queries, product analytics queries like trends, funnels, and paths, SQL, dashboards, web analytics, replay vision, feature flags, experiments, customer analytics, scouts, reports, endpoints, marketing analytics, surveys, heatmaps, workflows, destinations, batch exports, notebooks, etc.

**Data-adjacent:** ELT, AEO/GEO tool, email, warehouse-native experiments. Data-adjacent things are okay to offer if it completes a product category, but they won't receive marketing or sales attention, and the team's primary focus should be on the things that bring data in or that use data directly.

**Doesn't use data:** things that don't collect unique categories of data, don't put data to use, and aren't data-adjacent (for example, ReviewHog, live debugging, or tasks as a sellable product) are not tools that we offer. We can build them as internal tools if there is sufficient need. They should not get any space in the UI for our customers, and MCP tooling should not be available for them. (It's fine for internal tools to be available to us in the UI and MCP - this is about what our customers see.)

## How we pick new products

Until products are built and launched, it's hard to predict which ones will do well. Because of this, we want to be working on a mix of new products at any given time. Some we're very sure will do well, others might be more of a bet with a potentially big outcome.

Products should fit these criteria before we build them:

- They add more data (for example, more events) or different types of data (for example, errors or logs), or use the data we already have
- They have an initial ICP of [someone on the product team](https://posthog.com/handbook/who-we-build-for#our-current-persona)
  - Ideally, the ICP does not change quickly to someone far removed from the product team
- They already have $1bn competitors on the market, or are in extremely fast-growing markets
  - For example, AI Observability did not have a $1bn competitor when we started it, but the market was growing very quickly
- Someone is very excited about building this product internally
  - People pursuing their interests get more done, go much further, and execute to a better standard
  - Additionally, each product must have a Blitzscale sponsor
- The product has a future in 2030, i.e. it's not something 2020-style

### Are there any exceptions?

We build lots of cool things at hackathons and when inspiration strikes. Not all of those should become paid-for products, but it's nice to let them see the light of day, especially if it can make a customer happy. 

We encourage you to build things that can be turned into open-source software and offered in that way. This is a great option for dev tools, tangential projects, and cool little things you just want to hack away at. 


## How new products get built

Sometimes the <SmallTeam slug="blitzscale">Blitzscale team</SmallTeam> will decide a new product needs to be built. They'll find someone internally to run it, ideally someone who's been at PostHog for at least 6 months (we tried getting new people to ship new products, but they often struggled to ship quickly).

Other times you might have an idea for a great product we should build. In that case, use the <PrivateLink url="https://github.com/PostHog/requests-for-comments-internal/blob/main/_TEMPLATES/request-for-comments-new-product.md">New Product RFC template</PrivateLink>. You might choose to hack together a prototype of the product to demo and show off, which you should do! Blitzscale only needs to get involved if you want to start working on this product full time. At that point, we are choosing whether to invest a pretty serious amount of money into launching it, so we want to get that right.

The best products are often ones that not everyone thinks is a good idea before launch. For example, Tim was against building Session Replay, and it's one of our most popular products. To make sure we take big bets, _any_ <SmallTeam slug="blitzscale">Blitzscale team</SmallTeam> member can OK a new product being built, even if other Blitzscale members disagree. That Blitzscale person will be the one who the new team reports to. This way we avoid consensus stopping us from making big bets.

For a complete walkthrough of the product lifecycle, see [releasing new products and features](/handbook/product/releasing-new-products-and-features).

See our [roadmap](/roadmap) for what we're currently working on. 

## How to pick which feature within an existing product to build

In the early days, you'll be shipping the main few features that your category of product has as standard. In product analytics, this would be something like (1) capturing events, (2) trends, (3) funnels, (4) retention, and (5) person views.

Once this is done, you'll get a stream of feature requests and bug reports from users. You can't go too wrong if you listen to these and, by default, prioritize those that help us get in first, first. For example, with our data warehouse, we picked multi-tenant architecture because we wanted startups to be able to get started for free or very little initial cost - even though a single tenant approach would have given us an MVP faster. Sometimes, if sales are asking, you may choose to prioritize a feature for a big customer earlier, but you should never do this when you wouldn't have shipped it at some stage anyway. However, be cognizant of how often you do this, and whether now is the right time to be shifting your [persona focus](/handbook/who-we-build-for#our-current-persona). 

Later on, you can then _innovate_ several ways:

* unpeel your product - you start with the software, then offer API access, then offer better API access, then infrastructure (if you are feeling brave) - *by default, start with this* reminder: charge for API access appropriately, speak to Annika for help figuring this out. Doing this increases our luck surface area (it means your users will find new use cases).
* features more specific to our ICP (make it more engineering-y, more customization, more power)
* integrate it with our other products (either feature them _in_ the product you just built, or feature your product in _theirs_)
