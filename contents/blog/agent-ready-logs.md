---
title: Five prompts to make your logs agent ready
date: 2026-12-18
author:
  - sara-verdi 
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/make_your_logs_more_agent_friendly_35a926e575.png
featuredImageType: full
ogImage: generated
tags:
  - Engineering
  - AI
  - Logs
seo:
    metaTitle: "How to make your logs agent-friendly"
    metaDescription: "The first reader of your logs is now an agent. Here are five prompts we ran to make ours agent-friendly"
crosspost:
  - Blog
---

When an alert fires at PostHog, the first thing to read the logs usually isn't a human.
 
For example, <TeamMember name="Keelan Jenkinson" showOnlyFirstName />, who works on our <SmallTeam slug="cloud-platform">Cloud Platform team</SmallTeam>, hasn't opened our [Logs UI](/logs) since around August. He doesn't really need to – when an alert fires, our in-house incident agent, Sherlock, has already picked it up, [queried the logs](/docs/logs/surfaces/mcp), and started analyzing.
 
While this is a huge help, logs are usually written for humans and agents read logs differently. Luckily, agents are also good at telling you what they need and where your logs failed them. 

We know because we did just this. Here are a few prompts we've run to make our logs more agent-friendly.
 
## #1. Ask your agent where it got stuck
 
```
Read the traces for [agent] from the last 30 days. Find the tool calls that returned more than you could read, returned nothing, were retried straight away, or used a field name that came back null. For each one, tell me the cause and the smallest fix.
```
 
When we tried this, <TeamMember name="Jon McCallum" showOnlyFirstName />, from our <SmallTeam slug="apm">APM team</SmallTeam>, asked a second agent to go through a month's worth of traces to see where Sherlock kept running into trouble. He uncovered three problems:
 
1. **Over 30% of log searches returned more than the agent could read.** Log rows hold way more metadata than the message, like timestamps, IDs, and details on where the log came from. For example, Sherlock asked for a number of lines, rather than an amount of text. But agents can't see a result's size until it comes back. In this case, since the result was too large, the agent's harness (Claude Code) saved the results to a file that Sherlock didn't read. So Sherlock just ran the same search again.

2. **Field names came back as codes.** Sherlock asked for `team_id` and for 19 out of 30 requests, it got back the alias `col_6c24016445c8`. The data was technically all there, but the label was unreadable because the agent didn't have the key to translate that code into proper names.  

3. **Lookups only checked the past hour.** 
Every log search needs a time window because there are often too many logs to process. Sherlock never set a time range on its lookups, so the search defaulted to a one-hour window. For any alert older than that, Sherlock missed it. 
 
Jon's investigation led to two fixes he merged the same day. Sherlock now gets real field names back and sets its own time ranges.

You can also shrink oversized results on the logging side:

- Keep messages short.
- Do not log full request or response bodies.
- Leave out unnecessary information.

Logs must be treated differently than analytics because they are read line by line and aren't structured and counted like events. 
 
## #2. Put values into attributes, not the message
 
A log line has a message and attributes. Most code tosses everything into the message, which is fine for a human, but it's like cramming a whole row of data into one spreadsheet cell.

This prompt, which Jon dubs a classic, splits the two apart to make the values queryable:
 
```
These logs from [service] are sending plaintext/JSON in the body only. Can we split the values out into attributes so we can query the logs more efficiently?
```
 
For example, say a database query is running slow and about to retry:
 
```python
logger.warning(f"Query to {host} took {duration_ms}ms (timeout {timeout_ms}ms), retrying (attempt {attempt}/{max_attempts}) for team {team_id}")
```
 
In your log viewer, that'll come out as:
 
```
Query to db-3 took 4523ms (timeout 5000ms), retrying (attempt 2/3) for team 1234
```
 
That's easy enough for a human to read, but since all the numbers are hypothetically crammed into a single cell, the agent can't filter, group, or count on. It would have to search the text or write a regex to find the right info.  

After the prompt, the message becomes one fixed name and the values are fields:
 
```python
logger.warning("db_query_slow_retrying", host=host, duration_ms=duration_ms,
               timeout_ms=timeout_ms, attempt=attempt, max_attempts=max_attempts,
               team_id=team_id)
```
 
This includes all of the same information, but now the agent can find queries close to timing out, check whether it's one slow host or all of them, and count how often it happens. 

To see this in practice, I ran a quick test on 404 errors from a single service two different ways: 

- A regex on the message.
- A filter on the status code attribute. 

The regex on the message missed about 1 in 18 errors because one service logs them two different ways. [Filtering on an attribute](/docs/logs/search) caught all of them. Since regex only shows you what it matched, the agent got a count of 6,102. It had no idea that 358 lines were missing. We only caught it because the attribute filter came back with 6,460.
 
## #3. Give every event one fixed name
 
```
Find log calls in [service] where the event name or message changes from call to call because a variable is baked into it. Replace each one with a fixed event name and move the variable into its own field.
```
 
The event name is part of the log that should never change because everything else depends on it — filters match it, dashboards group by it, and alert rules subscribe to it. If you put a value in the name, it's no longer constant. The log looks structured, but the part that's never supposed to change will now change every time. 
 
We fixed [one of these](https://github.com/PostHog/posthog/pull/47402): the event name was built with an f-string, `f"duckling_{table}_partitioning_set"`, which meant every table produced a differently named event. So, there was no single name to search or alert on, and an alert set up for one table would miss all the others.

The change kept a fixed name and moved `table` into a field. Now, every partitioning event shares one name, so one alert watching for that fixed name catches all of them.
 
## #4. Log the paths where nothing happens
 
```
Find the code paths in [service] that return early, skip work, or catch an error without logging anything. For each one, add a single log event with a fixed name and a reason field (a short enum, not free text). Keep other fields to IDs and counts.
```
 
Logs usually get written around actions, so when nothing happens, nothing gets logged. A skipped job then looks the same as one that ran fine, and an agent investigating will conclude nothing went wrong.
 
For example, we have a docs writer agent keeps an eye out for merged PRs and decides whether our docs should be updated or not. When it failed to publish something, sometimes the failure went to error tracking, and other times the skips weren't recorded anywhere. In this case, five different failure causes all logged the same reason, and a missed merge could not be differentiated from a correct skip. 
 
Thankfully, <TeamMember name="John Waters" showOnlyFirstName />, from the <SmallTeam slug="wizard-and-docs">Wizard & Docs team</SmallTeam>, clocked this and [put up a PR](https://github.com/PostHog/posthog/pull/133161) to add structured log lines to those silent paths. Now, each path has a reason so the agent can filter for skips, group by reason, and report back something like, "12 merges were skipped because of xyz," instead of saying nothing at all. 
 
## #5. Tell your agents how to log before they start
 
Agents write a ton of new code, including log lines, and they follow whatever rules they can find. Drop something like this into your AGENTS.md to keep things standardized:

```markdown
## Logging
- Log messages are short event names in snake_case (1–3 words). Put everything else in attributes.
- Use these attribute names exactly: team_id, user_id, distinct_id, session_id, trace_id, span_id.
- Never log full request or response bodies. Log IDs and sizes instead.
- Every early return, skip or no-op logs an event with a `reason` attribute.
- Errors say what failed, why, and what the caller should do next.
- Never return an empty result to hide a failure Raise, or return an explicit error.
```
If you don't have a section like this yet, you can ask your agent to write it based on these rules.  

We took a similar approach with the [PostHog Wizard](/docs/ai-engineering/ai-wizard). <TeamMember name="Edwin Lim" showOnlyFirstName /> on the <SmallTeam slug="wizard-and-docs">Wizard & Docs team</SmallTeam> had the Wizard create a dedicated logger and send only a handful of example lines, because he didn't want anyone "unintentionally sending PII or huge volume of logs from the start." A few lines of simple instruction up front are a heck of a lot easier than cleaning up hundreds of log lines or wrangling agents who can't complete their jobs.  
 
## Give your agents a leg up with PostHog
 
Keelan probably still hasn't opened our Logs UI – and that's okay! Our logs are now better suited for when Sherlock steps in. Yours will be for your agents, too. Just run prompt #1 and work through the rest from there.
 
[PostHog Logs](/docs/logs) accepts anything you send over OpenTelemetry, links log lines to traces and session replays, and lets your agent query everything through the PostHog MCP. Try it for yourself; the first 10 GB each month is free.
 