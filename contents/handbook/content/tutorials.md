---
title: Tutorials
sidebar: Handbook
showTitle: true
---

The goal of a tutorial now is to be a recommended use case for PostHog, primarily written for agents, but usable by humans. It's more readable than docs but less than [learn content](/handbook/wizard-and-docs/learn) for example. 

The [Editorial team](/teams/editorial) has been responsible for tutorials in the past and still are the main ones, but rely on [Wizard & Docs team](/teams/wizard-and-docs) to review them. 

## Refreshing tutorials

We have <PrivateLink url="https://us.posthog.com/project/2/skills/refresh-tutorial">a skill for this</PrivateLink>.

Setting it up requires a tester project. I use a personal account to really stay clear of project 2 and also to know that this project actually has normal features (PostHog accounts get all sorts of development features). I connect this to the agent via the [hog CLI](/docs/cli) which requires a [personal API key](/docs/api/personal-api-keys). It also requires checking out [`posthog/posthog.com`](https://github.com/PostHog/posthog.com) locally.

I find it helpful to generate a bunch of updates at the same time and then go back and review the agent output. Agents run in parallel and open separate worktrees to do the work. I use a [Herdr](/handbook/customer-success/how-we-set-up-our-agents#herdr-and-posthogs-shared-pieces) space to manage these threads along with review their work. Just clarifying and answering any questions it has is probably all you need to do before PR and you can modify from there.

I pick them based on which ones get the most views, clicks, and agent requests in the <PrivateLink url="https://page-tracker.hosthog.dev">tutorial page tracker</PrivateLink> and haven't been updated recently. Eventually this could be automated, but it is manual for now. 

Screenshots are saved as untracked files and need to be checked, cropped, changed, and then [uploaded to Cloudinary](/handbook/engineering/posthog-com/assets). Agents are doing an increasingly good job at this, thanks to Sarah's screenshot skill. 

It often requires prompting after it has updated the tutorial to clarify and improve. This is a significant amount of the work. I like looking over the tutorial in the preview to make sure it looks good and makes sense. I edit obvious bad sentences and paragraphs but don't read too deeply. 

Some tutorials need prompting to add more or connect more products, recommend a better way to do it. Like [the performance marketing one](/tutorials/performance-marketing) didn't use [sources](/docs/data-pipelines/sources) or [marketing analytics](/docs/web-analytics/marketing-analytics) before I asked it to. 

I basically defer to what the reality of using the product is like, what the agent discovers. Docs and existing way to do things is often wrong. Ask the agent to verify.

Once you're done, the wizard and docs team are the best to review, they will just check with their agents. 

Often times when updating tutorials, the agent will find a bug. Do feel free to report these by [opening an issue](https://github.com/PostHog/posthog/issues/new/choose) or [fixing the docs](/handbook/wizard-and-docs/writing-product-docs) in a separate PR. 
