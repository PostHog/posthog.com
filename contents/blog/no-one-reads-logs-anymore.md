---
title: "No one reads logs anymore (but your agents do)"
date: 2026-12-08
author:
  - sara-verdi 
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/ai_observability_vs_evals_what_s_the_difference_d39feb55a4.png
featuredImageType: full
ogImage: generated
tags:
  - Engineering
  - AI
  - Logs
seo:
    metaTitle: "How to write logs your agent can actually read"
    metaDescription: "The first reader of your logs is now an agent. Here's how to write logs an agent can read in one pass, with real examples from PostHog's own incident agent."
crosspost:
  - Blog
---

When an alert fires at PostHog, the first thing to read the logs usually isn't a human.

Keelan, who works on our Cloud Platform team, hasn't opened our Logs UI since around August. He doesn't really need to—when an alert fires, our in-house incident agent, Sherlock, has already picked it up and started reading the logs. And if Keelan owns the alert and wants a second opinion, he pastes it into Claude to find the logs, work out what happened, and report back.

This kind of process is becoming more and more typical. But even if the first reader of a log line is an agent, logs weren’t really written with that type of reader in mind. They were written for a human with context (and a whole lot of patience).

This post is built around one question you can ask of any log line, error message, or logging convention: **Could an agent read this in one pass and come back with an answer?**

It sounds like an incredibly low bar, but it isn't. For example, when we had an agent check how Sherlock was getting on, almost a third of its log searches came back too big for it to read at all. Much of what it couldn't read was noise that a human would have skimmed past without a second thought. But the agent can’t skim. So, it fails the test above in four different ways, which we’ll jump into now.

## Agents forget everything

Humans have more context when reading logs. They know about last week’s incident, which service is always noisy, or which errors are safe to ignore, but an agent starts every run from zero. Whatever it needs to know has to be in the log line itself.

Here’s the same event logged two different ways:

```python
# Readable to you
logger.info(f"Refreshed Stripe token for team {team_id} after {retries} retries")

# Readable to an agent
logger.info("stripe_token_refreshed", team_id=team_id, retries=retries)
```

The first line is perfectly clear to a human. To an agent, the team ID and the retry count are just characters in a string. If it wants to answer "which teams are affected?", it has to pull them out with a regular expression and hope every message is worded the exact same way.

We’ve experienced this issue ourselves. In some of our services, the team ID only existed inside the message text, so our incident agent had to dig it out with a regex before it could group errors by team. Meanwhile it asked for the log schema 64 times in a month, because it couldn't remember that it had already asked.

You can avoid this by writing the log with a short event name and structured attributes. The event says what happened and the attributes can explain everything else. That one line now passes the test because an agent can filter, count, and group based on attributes alone.

## Agents make (un)educated guesses

A person skimming logs probably won't notice that one service writes `team_id` and another writes `teamId`. An agent will, but not in a helpful way. Ours asked for `team_id`, got nulls back from every service that used `teamId`, and carried on as if there was nothing to find.

Normally, inconsistent names are a minor annoyance—you search for both and move on. An agent doesn't know there's a second name to search for. That's what makes inconsistent naming so sketchy for an agent. Instead of failing, it gives a confident, incomplete answer.

So pick one name per thing and stick to it everywhere. Then record the names somewhere your agents actually read, like your AGENTS.md file, so the next agent won’t have to guess.

## Agents have fixed budgets

A human can look at a wall of text and spot the one line that matters. Since an agent can't skim, it has to read everything you return, and if the result is too big, it doesn't see any of it. Our incident agent runs on Claude Code, which saves oversized tool output to a file and never shows it to the model.

That's what happened to almost a third of its log searches. The results the agent couldn't read had a median of 91,000 characters, and very little of that was the actual message. It was full of fields nobody needed, like trace IDs that were all zeros, the same severity written three different ways, or an empty event name. Some of that was on us, since our own tooling returned those fields by default. But the lesson holds for anyone writing logs.

It also costs you double. When our agent got a result it couldn't read, its most common next move was to run the same query again.

We’ve found a few good habits here can go a long way:

- **Don't log whole payloads.** Log the IDs and the sizes. Anyone who needs the full request can look it up.
- **Cap long messages,** and mark where you cut them, so nobody mistakes a fragment for the whole thing.
- **Leave out empty and placeholder fields.** An all-zero trace ID tells an agent nothing but still uses up its budget.

If a search returns more than the agent can hold, it won’t come back with an answer, even if the information that’s buried is crucial for debugging.

## Agents are too literal

Most logging is built around errors: something throws, and you log it. So, quiet failures, like an empty result or a job that never ran, usually go unlogged, because a human would notice the gap. An agent won't.

Michael on our team runs a nightly agent loop over our Workflows logs to catch new failures. One night it asked how many errors had happened in the last 24 hours and got back 0, with no error. That's a concerning way to fail the test: the agent comes back with an answer, yet the answer is wrong.

![agent loop](https://res.cloudinary.com/dmukukwp6/image/upload/Screenshot_2026_12_08_at_4_24_29_PM_b37f82bc83.png)

There are three instances where silence usually misleads an agent:

- **Errors that look like empty results.** "No results" and "this didn't work" need to look different. Say what failed, why, and what to try next.
- **Work that didn't happen.** If a job skips, exits early, or decides there's nothing to do, log that it did and why. Otherwise "nothing happened" might look like "everything's fine."
- **Things the agent can't see.** Attach trace, span, and session IDs so it can follow a line to the request or the user behind it. And if a service doesn't send logs anywhere an agent can reach, write that down too. An agent can't flag a gap it doesn't know exists.

## Your new reader writes logs too

There's a catch to all of this: the agent reading your logs is also writing them. And if your logging rules only live in a style guide or a senior engineer's head, they won't make it into the code.

We learned this one the hard way. Tue on our team found a workflow that had been failing for 10 days because of a single logging call. The logger didn't accept the arguments it was given, so the log line threw an exception and took down the job it was meant to describe. A quick search found 56 more like it. His fix was a lint rule, plus a note in AGENTS.md so the next agent wouldn't repeat it.

![logger error](https://res.cloudinary.com/dmukukwp6/image/upload/Screenshot_2026_12_08_at_11_54_59_AM_4aff3802ff.png)

Here's a version you can drop into your own AGENTS.md to avoid the same problem:

```markdown
## Logging

- Log messages are short event names in snake_case (1–3 words). Put everything else in attributes.
- Use these attribute names exactly: team_id, user_id, distinct_id, session_id, trace_id, span_id.
- Never log full request or response bodies. Log IDs and sizes instead.
- Every early return, skip or no-op logs an event with a `reason` attribute.
- Errors say what failed, why, and what the caller should do next.
- Never return an empty result to hide a failure. Raise, or return an explicit error.
```

## The best critic of your logs is another agent

You don't have to guess whether your logs pass the test—you can just ask another agent. That's how we found everything in this post.

Jon on our logs team didn't sit down and theorize about what might be wrong. He pointed a second agent at Sherlock's traces and asked it to report where things went sideways. The report came back with specific, fixable problems, and two fixes were merged the same day.

You can do this, too. Just trace the agent that reads your logs, hand the traces to another agent, and ask it to look for:

- **Results that were too big** for the agent to actually see.
- **Immediate retries,** which usually mean the first answer didn't land.
- **Empty results,** and whether each one was real or a broken query.
- **Guessed field names** that came back null.

Each and every one of those is a spot where your logs failed the test. If you fix how they're written, the agent will stop struggling with them.

## Write for the reader you have

Every section of this post comes back to the same question: could an agent read this in one pass and come back with an answer? To make that easier to ask, we turned it into a short checklist. Run your logs through it the next time you add logging, or after an incident where the logs didn't particularly help.

![checklist](https://res.cloudinary.com/dmukukwp6/image/upload/Put_your_logs_to_the_test_1x_1_c337b70b81.png)

If an agent can read your logs in one pass and come back with an answer, they're good logs. Yay! Plus, humans will like them too.

If you want to try this on your own logs, [PostHog Logs](/docs/logs) accepts anything you send over OpenTelemetry, links log lines to traces and session replays, and lets your agent query everything through the [PostHog MCP](/docs/model-context-protocol). The first 10 GB each month is free.