---
title: Product priorities
sidebar: Handbook
showTitle: true
---

PostHog overall does two things, and in this order:

1. We collect customer data.
2. We help them put that data to use.

Customers see nearly all the value in PostHog when they put the data to use, whether that's querying from their agent, using our insights UI, getting alerts and reports for deviations, and whatever else. 

But, in order to help customers put their data to good use, we need to collect that data. So, this should be the first step for any customer, and shouldn't be considered totally "complete" until all data types (explained below) are being collected. 

> Aiming to get all data types collected for every customer is an ambitious goal. However, it's what we should attempt to do. Collecting all the data types means we can get better answers for the customer from their data. 

## The types of data we collect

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

> Yes, agent data can be thought of as user data or application data or some mix of the two. But, it's an important category of data that we need to make sure we collect, so it's a pillar of its own. 

> These categories are somewhat distinct from the actual data structures we use. The data structures we use are limited to events, replays, persons, logs, metrics, and warehouse sources. Everything we build should be built on top of one of these data structures. Any new data type that isn't built on top of these needs to be a conscious decision that involves the <SmallTeam slug="blitzscale">Blitzscale team</SmallTeam>.

### Getting customers to collect every data type

Collecting each of these data types is the first goal for every customer. We show each data type and its status (whether or not it's being collected already) very visibly in the UI, recommend it via MCP, suggest it via email, etc. Who owns each of these:

- **UI** - <SmallTeam slug="growth" />, with guidance from <SmallTeam slug="platform-ux" />
- **MCP responses** - <SmallTeam slug="growth" />, with help from <SmallTeam slug="context-and-mcp" /> for structural things if needed
- **Email** - <SmallTeam slug="developer-marketing" />

## How we should think about our products, features, and tools

We are not building new products right now. We will in the future, but for now everything we build should make our existing products better. See [deciding which products we build](/handbook/which-products) for more.

Everything we build on top of that data falls into one of three categories: puts data to use, is "data-adjacent," or doesn't use data.

**Puts data to use:** user-defined queries, product analytics queries like trends, funnels, and paths, SQL, dashboards, web analytics, replay vision, feature flags, experiments, customer analytics, scouts, reports, endpoints, marketing analytics, surveys, heatmaps, workflows, destinations, batch exports, notebooks, etc. These are the most valuable products, features, and tools, and thus will get the most consideration for staffing, marketing, and sales.

**Data-adjacent:** ELT, AEO/GEO tool, email, warehouse-native experiments. Data-adjacent things are okay to offer if it completes a product category, but they won't receive marketing or sales attention, and the team's primary focus should be on the things that bring data in or that use data directly.

**Doesn't use data:** things that don't collect unique categories of data, don't put data to use, and aren't data-adjacent (for example, ReviewHog, live debugging, or tasks as a sellable product) are not tools that we offer. We can build them as internal tools if there is sufficient need. They should not get any space in the UI for our customers, and MCP tooling should not be available for them. (It's fine for internal tools to be available to us in the UI and MCP - this is about what our customers see.)

## AI products and features

AI is an important tool in our belt. All teams should reach for AI when it falls into the guidelines below and when it's the right tool for the job. However, we shouldn't be chasing down AI products and tooling simply for the sake of doing so. PostHog's data positioning is as relevant today, in the AI world, as it was in 2020 when we started. The landscape looks different - how people use our tools is different, what the use-cases are is different, what people expect out of their services is different. But data collection, management, and querying itself is a lasting need. We don't need to be adding new strictly AI products all the time to endure in this world. Use AI when it makes sense, don't use it when it doesn't, and know that all of our products don't need to _be_ AI in order to remain relevant and useful.

Here's what's in and out of bounds for AI products and features.

**In-bounds:** features, processes, and more that make unique use of the data we collect.

- Models we own, trained on our data, that materially improve the user experience in a way that they couldn't get from a competitor. The replay model is an example.
- Processes like our replay vision pipeline, which solve harder problems than running an agent in a loop. Tokens are used (and charged) at the end, but price should be compared to value, not raw token costs.

**Out-of-bounds:** products or features that are primarily wrappers for 3rd party tokens, and things that don't require us to own the data.

- Chat apps like desktop or PostHog code are wrappers for 3rd party tokens and don't contribute to or necessarily use our data any more than a 3rd party app like Claude or Codex would.
- Wrappers are particularly difficult because of the cost structures - we pay more for tokens at our cost than a user would pay for them on a sub. In the future, if this landscape changes, we could maybe consider these again, but at the moment it's a losing proposition for us, and isn't necessary for us to succeed with our data products.

## Where people come across our products

There are four places where people come across our products:

- **Web UI** - owned by <SmallTeam slug="platform-ux" />
- **Mobile UI** - follows from web UI
- **MCP** - owned by <SmallTeam slug="context-and-mcp" />
- **Marketing** - owned by marketing
  - Content
  - Website

The tricky ones are the web UI, and therefore the mobile UI, because everyone wants their product to be the most visible for the best reach. So, we need some principles that help us know how to do this in a way that's best for our customers and best for PostHog.

**<SmallTeam slug="platform-ux" /> owns the homepage, product grouping, and navigation of the app.** These are things that require dedicated user research to see what lands best, and shouldn't necessarily be decided by this document. Navigation is defined as any wayfinding experience a user expects to be stable across product pages. The principles below will help them make these decisions.

### Navigation

- **Navigation should be consistent.** Buttons should not move, things should not be pushed to the top to get more clicks.
- **Navigation should reflect the entry-point for jobs that users are trying to do.**
  - For example, Collect -> Manage -> Monitor -> Analyze/Understand -> Action. These names can be changed, but the concept of defined groups of actions is what we should aim for.
  - If something has to do with collecting data, it should be found in the Collect area, even if it relates to a specific product. Individual product views can link to the Collect pane for the relevant data.
- **Cross-sell is how you get someone from one product to another.**
  - These can be dedicated CTAs, OR they can simply use features from another product area to make your product better. For example, experiments having a button or suggestion to watch replays of people in the experiment is a cross-sell to the replay product.
- **Products that are closest to the data types should be prioritized in their groups.**
  - For example, product analytics is closer to events than experiments is, though they both use events.
  - This doesn't necessarily mean that they should be listed in a certain order (it's possible that alphabetical listing makes the most sense), but that the default experience for an event type is the product that most directly uses that data.
- **Secondary products should know how they contribute to the primary data type.** Often it's through stickiness - the more deeply someone uses events, the less likely they are to churn.
  - If stickiness is the goal, growth happens when you can get someone who is already using a related product to use your product.
- **AI products get surfaced based on what they do, not because they're AI** (see [AI products and features](#ai-products-and-features)).
  - If it's something the user can interact with in real-time to make using PostHog easier (eg PostHog AI), it can get priority.
  - If it surfaces information as part of an optional product (eg self-driving), it doesn't get extra priority. It should be surfaced in the inbox (if relevant) and in the most relevant navigation grouping.

### Inbox

The Inbox should be a place where anyone goes to find anything they need to know about their PostHog instance. It should list alerts about event schema deviations, notices about failed source syncs, suggestions to disable modeled tables that aren't used, and self-driving reports. Importantly, using any one product shouldn't be a requirement for using the inbox.
