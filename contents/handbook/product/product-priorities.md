---
title: Product priorities
sidebar: Handbook
showTitle: true
---

PostHog overall does two things, and in this order:

1. We collect customer data.
2. We put that data to use.

Our primary emphasis should be making sure we collect every type of data for our customers: user data, application data, business data, and agent data.

Our secondary emphasis should be on putting that data to use.

Putting the data to use is where customers see the value, so those products should probably get more attention from a marketing standpoint. But when it comes to our product strategy, we can't do anything with data unless we are collecting the data. So collecting is higher on our internal list of product priorities.

## The types of data we collect

The types of data that we collect for our customers are:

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

## Making sure data gets collected

Collecting each of these data types should be seen as our primary emphasis by showing them and their status very visibly in the UI, recommending it via MCP, suggesting via email, etc.

Ownership of making sure data types get collected:

- **UI** - <SmallTeam slug="growth" />, with guidance from <SmallTeam slug="platform-ux" />
- **MCP responses** - <SmallTeam slug="growth" />, with help from <SmallTeam slug="context-and-mcp" /> for structural things if needed
- **Email** - marketing

## Everything else

Everything else we do is secondary and falls into three categories: puts data to use, is "data-adjacent," or doesn't use data.

### Puts data to use

- User-defined queries
- Product analytics queries like trends, funnels, and paths
- SQL
- Dashboards
- Web analytics
- Replay vision
- Feature flags
- Experiments
- Customer analytics
- Scouts
- Reports
- Endpoints
- Marketing analytics
- Surveys
- Heatmaps
- Workflows
- Destinations
- Batch exports
- Notebooks
- etc.

### Data-adjacent

- ELT
- AEO/GEO tool
- Email
- Warehouse-native experiments

Data-adjacent things are okay to offer if it completes a product category, but they won't receive marketing or sales attention, and the team's primary focus should be on the things that bring data in or that use data directly.

### Doesn't use data

Things that don't collect unique categories of data, don't put data to use, and aren't data-adjacent (for example, ReviewHog) are not tools that we offer. We can build them as internal tools if there is sufficient need. They should not get any space in the UI for our customers, and MCP tooling should not be available for them. (It's fine for internal tools to be available to us in the UI and MCP - this is about what our customers see.)

## Where people come across our products

There are four places where people come across these products:

- **Web UI** - owned by <SmallTeam slug="platform-ux" />
- **Mobile UI** - follows from web UI
- **MCP** - owned by <SmallTeam slug="context-and-mcp" />
- **Marketing** - owned by marketing
  - Content
  - Website

The tricky ones are the web UI, and therefore the mobile UI, as well as the marketing website.

How things should be grouped is something that needs dedicated user research to see what lands best, and is owned by <SmallTeam slug="platform-ux" />. In absence of that, some principles that should work as a guiding light:

- **Navigation should be consistent.** Buttons should not move, things should not be pushed to the top to get more clicks.
- **Navigation should reflect the entry-point for jobs that users are trying to do.**
  - For example, Collect -> Manage -> Monitor -> Analyze/Understand -> Action. These names can be changed, but the concept of defined groups of actions is what we should aim for.
  - If something has to do with collecting data, it should be found in the Collect area, even if it relates to a specific product. Individual product views can link to the Collect pane for the relevant data.
- **Cross-sell is how you get someone from one product to another.**
  - These can be dedicated CTAs, OR they can simply use features from another product area to make your product better. For example, experiments having a button or suggestion to watch replays of people in the experiment is a cross-sell to the replay product.
  - Teams should largely own their own cross-sell, but they can ask <SmallTeam slug="growth" /> for ideas if they are stuck.
- **Products that are closest to the data types should be prioritized in their groups.**
  - For example, product analytics is closer to events than experiments is, though they both use events.
  - This doesn't necessarily mean that they should be listed in a certain order (it's possible that alphabetical listing makes the most sense), but that the default experience for an event type is the product that most directly uses that data.
- **Secondary products should know how they contribute to the primary data type.** Often it's through stickiness - the more deeply someone uses events, the less likely they are to churn.
  - If stickiness is the goal, growth happens when you can get someone who is already using a related product to use your product.

## AI tooling

For a little while AI and self-driving was seen as the future of PostHog. The data pyramid with "let PostHog self-drive" was seen as the ultimate goal.

Though it wasn't stated explicitly (and it should have been), this changed with our Data Data Data refocusing.

The future of PostHog is collecting and storing data, and providing tools that let people action that data. Letting people use agents to analyze that data is an imperative; expecting people to use our agents to analyze that data is not.

We need to distinguish between the goals of PostHog overall, and the goals of the individual products. Our overarching goal is to "[equip every developer to build successful products](/handbook/why-does-posthog-exist)." We do that primarily by collecting their data and giving them the tools - including but not limited to self-driving - to build successful products.

Importantly, if someone wants to set up their own system for this, we should be okay with that. We should think of <SmallTeam slug="self-driving">self-driving</SmallTeam> as a product similar to our warehouse products (modeling, ETL, etc.) - people can use ours if they like it, but they can also bring their own. We can have huge, visionary goals for these products - the self-driving team should still aim to make our customers' products completely self-driving. But that's the goal of the individual product - not the goal of PostHog as a whole.

This means that self-driving should not get any extra priority over any of our other products. It probably has a great opportunity for cross-sell from nearly every product, which is awesome. But we don't need to force people into it, and we don't need to see it as the "future" of PostHog.

## Pricing

See [pricing principles](/handbook/engineering/feature-pricing#most-of-our-revenue-should-come-from-collecting-data) for how this shapes what we charge for.
