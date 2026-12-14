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
 
[Keelan](https://posthog.com/community/profiles/44485), who works on our Cloud Platform team, hasn't opened our Logs UI since around August. He doesn't really need to—when an alert fires, our in-house incident agent, Sherlock, has already picked it up and started reading the logs.
 
Just because an agent is doing the busywork doesn't mean we can ignore traditional logging practices, though. It's still important to write structured logs with short, readable event names anyone can understand. The only thing that's changed is *who* does the work.
 
Cleaning up logging is a chore, and an agent will do it in an afternoon (without complaining). Since agents are now the ones reading the logs, they have a pretty good idea of what needs to be fixed. So, here are a few prompts we've run to make our logs more agent-friendly.
 
## #1. Ask your agent where it got stuck
 
```
Read the traces for [agent] from the last 30 days. Find the tool calls that
returned more than you could read, returned nothing, were retried straight away,
or used a field name that came back null. For each one, tell me the cause and the
smallest fix.
```
 
A trace lets you follow an investigation pretty closely, right down to the search the agent ran, and what it did with the results. [Jon](https://posthog.com/community/profiles/38376), from our APM team, asked a second agent to go through a month's worth of traces to see where Sherlock kept running into trouble. Here's what he found:
 
- **Over 30% of log searches returned more than the agent could read.** You'd think that agents are crazy good at skimming large files, but they aren't. That's because agents have fixed budgets for these kinds of things. Every word of a result has to fit inside the model's fixed context window, and, in this case, the results didn't. So, Claude Code just saved those results to a file that Sherlock never read. And most of the time, Sherlock ran the same search again.
- **Some fields came back with unreadable names.** The agent asked for `team_id`, but got a hash like `col_6c24016445c8` instead. Why does that break the agent? Because it's technically unreliable data, which is about as useful as no data. A human wouldn't hit this error because the Logs UI does its own name rendering. The MCP path was the only one that fumbled.
- **Lookups searched the wrong time window.** Every log search needs a time window because there are often too many logs to process. So, since there was never a specified time range, every search defaulted to a one-hour window. If an alert was older than that, Sherlock missed the logs from when it fired.
 
Thanks to the agent investigation, two fixes were merged that same day. The MCP now returns the field names, and it asks agents to pass the incident's date range.
 
## #2. Move values out of the message and into attributes
 
A log line has two parts: the message and the attributes. Most code will just toss everything into the message, which is fine if a human reads it. But message-only logging is like cramming hundreds of lines of data into one singular cell in a spreadsheet. This prompt, which Jon dubs a classic, splits the two apart to make the values query-able:
 
```
These logs from [service] are sending plaintext/JSON in the body only. Can we
split the values out into attributes so we can query the logs more efficiently?
```
 
For example, say a database query is running slow and about to retry:
 
```python
logger.warning(f"Query to {host} took {duration_ms}ms (timeout {timeout_ms}ms), retrying (attempt {attempt}/{max_attempts}) for team {team_id}")
```
 
In your log viewer, that'll come out as:
 
```
Query to db-3 took 4523ms (timeout 5000ms), retrying (attempt 2/3) for team 1234
```
 
A human can read that in one pass, but the agent can't query it because the numbers are hypothetically stuffed into one cell, so there's nothing to filter, group, or count on. After the prompt, the message becomes one fixed name and the values are fields:
 
```python
logger.warning("db_query_slow_retrying", host=host, duration_ms=duration_ms,
               timeout_ms=timeout_ms, attempt=attempt, max_attempts=max_attempts,
               team_id=team_id)
```
 
This includes all of the same information, but now the agent can answer things more directly.
 
## #3. Give every event one fixed name
 
```
Find log calls in [service] where the event name or message changes from call to
call because a variable is baked into it. Replace each one with a fixed event name
and move the variable into its own field.
```
 
This builds off point #2. In structured logging, the event name is the part of the record that's supposed to stay constant because everything downstream relies on it—filters match it, dashboards group by it, alert rules subscribe to it. Include a value in the name and that identity breaks. So while the log may look structured and pass in code review, the value snuck into the one place that's supposed to remain fixed.
 
We fixed [one of these](https://github.com/PostHog/posthog/pull/47402): the event name was built with an f-string, `f"duckling_{table}_partitioning_set"`, which meant every table produced a differently named event. The change kept one fixed name and moved `table` into a field. As the PR put it, a changing event name makes filtering and alerting unreliable. You can't alert on an event if it has a different name every time it fires because the agents don't understand what a name means, they only know whether it's spelled right or looks the same.
 
Now, every partitioning event shares one name, so one alert watching for that fixed name catches all of them.
 
## #4. Make sure to log the paths where nothing happens
 
```
Find the code paths in [service] that return early, skip work, or catch an error
without logging anything. For each one, add a single log event with a fixed name
and a reason field (a short enum, not free text). Keep other fields to IDs and
counts.
```
 
Logs are typically created around actions, but when "nothing" happens, that typically goes unlogged. Why is this a problem? Because a job that skipped looks like the job went on, business as usual. And since that's not documented, an agent performing an investigation will conclude that nothing went wrong.
 
For example, the PostHog Knowledge Writer keeps an eye out for merged PRs and decides whether our docs should be updated or not. When the Writer failed to publish something, sometimes the failure went to error tracking, but it never made it to the logs.
 
[John](https://posthog.com/community/profiles/48388), from the Docs & Wizard team, clocked this and [put up a PR](https://github.com/PostHog/posthog/pull/133161) to add a new log line to fix those silent paths. Now, each path has a reason and the agent can filter for skips, group by reason, and report back something like, "12 merges were skipped because the writer team wasn't configured," instead of saying nothing at all.
 
## #5. Tell your agents how to log before they start
 
Agents write a ton of new code, including log lines, and they follow whatever rules they can find. Drop something like this into your AGENTS.md to keep things standardized:
 
```markdown
## Logging
 
- Log messages are short event names in snake_case (1–3 words). Put
everything else in attributes.
- Use these attribute names exactly: team_id, user_id, distinct_id,
session_id, trace_id, span_id.
- Never log full request or response bodies. Log IDs and sizes
instead.
- Every early return, skip or no-op logs an event with a `reason`
attribute.
- Errors say what failed, why, and what the caller should do next.
- Never return an empty result to hide a failure. Raise, or return
an explicit error.
```
 
We took a similar approach with the PostHog Wizard. [Edwin](https://posthog.com/community/profiles/33938) on the Docs & Wizard team had it create a dedicated logger and send only a handful of example lines, because he didn't want anyone "unintentionally sending PII or huge volume of logs from the start." A few lines of simple instruction up front are a heck of a lot cheaper than cleaning up a huge mess of logs afterward.
 
## Change is good `:)`
 
Keelan probably still hasn't opened our Logs UI—and that's okay! Our logs are now better suited for when Sherlock steps in. Yours will be for your agents, too. Just run prompt #1 and work through the rest from there.
 
Did you know [PostHog Logs](https://posthog.com/docs/logs) accepts anything you send over OpenTelemetry, links log lines to traces and session replays, and lets your agent query everything through the PostHog MCP? Try it for yourself; the first 10 GB each month is free.
 