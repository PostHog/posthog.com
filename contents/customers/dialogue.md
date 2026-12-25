---
title: How Dialogue tags @PostHog to pull product metrics into Slack
customer: Dialogue
featuredImage: >-
    https://res.cloudinary.com/dmukukwp6/image/upload/Dialogue_1920x1080_a2547ee130.png
date: 2026-12-15
---

PostHog was already in place when Aaron joined Dialogue AI as a Founding Engineer. His first reaction was a common one. "When I started, I was like, what does PostHog even do? Because it does so much. I couldn't even describe it."

He can describe it now, and in just one word: "metrics". Even better, the key metrics he cares about (built from [analytics](/product-analytics), [traces](/docs/ai-observability/traces), [errors](/error-tracking), and more) are just one @PostHog tag away in Slack.

<OSQuote
  customer="dialogue"
  author="aaron_lee"
  quote={0}
 />

Dialogue runs an AI-moderated user and market research platform used by companies such as Google, Meta, TikTok, and Wayfair. Its AI interviewer, George, talks to participants, asks follow-ups, and watches them click through websites in usability tests.

Behind the product is a small, seed-stage team, and PostHog helps them cover a lot of ground: [Real time destinations](/docs/data-pipelines/destinations/slack) pipe customer feedback into Slack, [Session Replay](/session-replay) shows where users get stuck, [Feature Flags](/feature-flags) gate releases, and [AI Observability](/ai-observability) traces George's tool calls and responses. And PostHog's Slack agent brings all of this together into their everyday conversations.

## On call with @PostHog

Like many engineering teams, Dialogue's devs take turns on call. "This week I'm the shield," Aaron says. "I protect the other engineers' time and let them work on their projects."

On call, Aaron watches two main Slack channels. One carries infrastructure alerts from Google Cloud. The other, #product-logs, is where customer feedback lands, and it gets there through PostHog real time destinations. The team didn't build the destinations by hand. They used the [PostHog MCP](/mcp) and had Claude do the setup.

When feedback lands in #product-logs, the on-call engineer replies in the thread and [tags PostHog](/docs/slack), often with a simple prompt like "look at the replay, help me triage this". The bot reads the whole thread before responding, so the feedback report itself is all the context PostHog needs to find the session, watch the replay, work out what happened, and report back in the thread.

If the fix can wait, Aaron tags the Linear bot in the same thread to file a ticket. Those tickets become the to-do list for quiet on-call weeks, when whoever's on duty cranks through the backlog instead.

Sometimes he brings in a second opinion. Dialogue has Claude in most of its Slack channels too, so now and then he'll tag both @Claude and @PostHog to "figure out what's going on here".

For their most important clients, Dialogue doesn't wait for someone to report a problem. Every Monday, a scheduled message in Slack asks PostHog to go through the past week of activity from that company's researchers and flag anything that went wrong. If something turns up, the on-call engineer picks it up from there.

<OSQuote
  customer="dialogue"
  author="aaron_lee"
  quote={1}
 />

## Researchers watch replays too

Aaron isn't the only one working this way. Six people at Dialogue use the Slack app regularly, and together they've tagged it more than 400 times since June. Outside Slack, nine people work with PostHog from Claude Code through the PostHog MCP, and more than half of what they ask it to do is run [SQL](/docs/sql). Instead of building an insight, they ask Claude a question and let it query the data.

Replays reach even further. About a dozen people at Dialogue [watch them](/docs/session-replay/how-to-watch-recordings), and not all of them are engineers. Dialogue's researchers use replays with their own clients, so when a client wants to understand what happened in a study, they can see it for themselves.

For the engineers, replays are where a lot of product changes start. For example, when a few participants reported problems with the consent form they saw before an interview, the team pulled up the recordings straight away. "Replays show us where people keep getting stuck. If it's one person, fine. If it's the same button tripping everyone up, we change it."

## New features start as a flag

Whether it's a fix or a feature, most product changes at Dialogue start life behind a flag that only the developer can see. From there it opens up to the other engineers, then the rest of the team, and then, if everything looks good, customers. Flags are actually the most-visited part of the PostHog web app across the whole team.

Not every flag gets made there, though. About one in four of the team's new flags now come from Claude, through the PostHog MCP.

<OSQuote
  customer="dialogue"
  author="aaron_lee"
  quote={2}
 />

Even George, Dialogue's AI interviewer, has to earn his rollout. When the team tested a new model, only around 10% of traffic got it behind a flag. When something looks off, they open George's traces in AI Observability to see each tool call he made and how he responded. "It's pretty useful connecting that to Claude and just figuring things out," Aaron says.

## It does so much (and that's the point)

"Being familiar with one platform that does so much makes things much easier for me as an engineer," Aaron says.

That's because Dialogue tracks the metrics for each study in PostHog from start to finish: the screener, the eligibility check, the interview room connection, and the completion code at the end. Those same events fill the team's dashboards and give @PostHog what it needs to answer data questions in Slack.

Want to triage like Dialogue? Add the [PostHog Slack app](/slack), then tag @PostHog in any thread to pull in replays, flags, and data without leaving the conversation.
