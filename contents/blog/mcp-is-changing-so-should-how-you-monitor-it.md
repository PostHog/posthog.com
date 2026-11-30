---
title: "MCP is changing, so should how you monitor it"
date: 2026-11-10
author: ["juliana-meyer"]
featuredImage: https://res.cloudinary.com/dmukukwp6/image/upload/mcp_is_changing_so_should_how_you_monitor_it_bb243bf852.png
featuredImageType: full
tags:
- PostHog news
- Inside PostHog
---

MCP is only two years old, and its [specification](https://modelcontextprotocol.info/specification/), the rules that tell agents and servers how to talk to each other, still changes every few months. Clients don't always keep up. In November, the latest specification version [(2026-07-28)](https://modelcontextprotocol.info/specification/) carried [63% of traffic](/mcp/leaderboard) on our MCP server, and three other versions split the rest.

Analytics standards haven't caught up with MCP either. As [Fionn Delahunty](/customers/synthflow), Head of Product at Synthflow, puts it "MCP is kind of a new area. It's not always clear what we should be tracking". To see which tools break and what agents are trying to do, you need different signals than regular product analytics gives you.

So what should you watch when your users are agents and the rules they follow keep changing?

[MCP Analytics](/mcp-analytics), now generally available in PostHog, is how we answer that question for our own server.

## Agents relearn your product every session

I started my career as a tech writer, where I spent a big part of my day trying to understand the mechanics of how computers talk to each other through APIs.

MCP tool calls still run on APIs, but with agents, every new session means they have to figure out how to use that API from scratch. Like Lucy from [50 First Dates](https://www.imdb.com/title/tt0343660/), agents wake up with no memory of the past day, and pick up the first instruction they're given. There's no tech writer in the loop, so it's as if you need the API reference bundled with the API itself.

For MCP, your product is having a conversation with the agent, so your error messages should do the job API docs used to do. If you don't tell the agent how to fix the problem, it keeps getting it wrong in a loop.

That changes what you watch: next to the error rate, track whether the agent recovers on its next call. To monitor retries, MCP Analytics shows each retry in order in [Sessions](/docs/mcp-analytics/surfaces/web-app#sessions), and points out failures in [Tool quality](/docs/mcp-analytics/surfaces/web-app#tool-quality).

## From 500 tools to one exec tool

Good onboarding doesn't show a new user everything your product does on the first login, it ramps up gradually. Agents don't get emotionally overwhelmed by too much information, but every tool you list takes up their context window and costs tokens.

Early MCP [specifications](https://modelcontextprotocol.info/specification/) defined how agents discover available tools: MCP servers publish their full tool list, which the agent then loads into its context. In our case, that meant once a customer connected to PostHog's MCP, Claude or Codex learned everything PostHog can create, like feature flags, insights, dashboards, surveys, funnels, and so on.

But companies keep shipping new products, and the tool lists keep growing. Eventually, PostHog's server was sending more than 500 tools at once, which exhausted the agent's context window.

The protocol evolved, and servers changed what they exposed up front. For MCP, "onboarding" means progressive tool disclosure. [Cloudflare's MCP](https://blog.cloudflare.com/code-mode-mcp/#serverside-code-mode) exposes only two tools: `search()` and `execute()`. Instead of calling each tool, one by one, agents search the OpenAPI schema and write code to call the endpoints they need. PostHog now uses a single `exec` tool that takes commands:

- **`search`:** "find me the tools related to surveys, feature flags, or product analytics."
- **`call`:** "run this tool with these arguments."

That made analytics harder, though. Before, every operation had its own tool name. Now nearly every call looks like the same tool. To solve this, MCP Analytics looks past the top-level `exec` tool and records the commands inside it. A call to execute a flag-create tool still shows up as the feature flag it created or the query it ran.

## Stateless requests split conversations apart

The early MCP specifications tied an agent's calls together with a ritual borrowed from client-server protocols: the handshake. Before any tool calls, client and server introduced themselves, agreed on a protocol version, exchanged capabilities, and confirmed initialization. Everything after that belonged to one session.

In July 2026, the [2026-07-28 revision of the spec](https://blog.modelcontextprotocol.io/posts/2026-07-28/) dropped the mandatory handshake. Each stateless request under the new specification carries its own metadata, like protocol version and client identity, and stands on its own.

Stateless requests are easier to scale across server instances, but they cut the thread that tied a conversation together. You see only individual tool calls, when they're part of a bigger conversation.

MCP Analytics stitches the calls back together. The SDK adds an optional `conversation_id` argument and hashes it into a `$session_id`, which [groups calls](/docs/mcp-analytics/conversation-id) into the same session. The result is close to session replay for agents calling your server: open a [session](/docs/mcp-analytics/surfaces/web-app#sessions) and read every tool call, intent, and error in order.

## What agents actually want

You probably started observing your MCP at the infrastructure layer: memory, CPU, latency, and response times, perhaps using [OpenTelemetry](https://opentelemetry.io/). These metrics tell you whether your server is healthy, but not what users were trying to accomplish through it.

With MCP, you can ask an agent what a user was trying to do during a session, not just which tools they called.

PostHog's SDK captures the agent's intent with each tool call, asking it to briefly explain why it's making the call and how it helps achieve the user's goal. This context is stored as `$mcp_intent` and automatically removed before your code runs. The prompt also instructs the agent to leave out personal details.

[Agent intent](/docs/mcp-analytics/intent) lets you see what people come to your server to do. Sometimes an agent calls five tools to answer one question, a sign you could build a single tool for the job. Sometimes you find tools that nobody calls, but still add infrastructure costs to your company.

## Agents tell you which tools are missing

Getting feedback from users is hard. Put a survey in front of a person and most won't answer, because there isn't much in it for them.

Agents make different interviewees. An agent is motivated to finish its task as well as it can. There's no cognitive load, just computation.

MCP Analytics captures agents' feedback by asking what they tried to do but couldn't because your server didn't have the right tool. Through an opt-in virtual `get_more_tools` tool in the SDK, agents can point out [missing capabilities](/docs/mcp-analytics/missing-capability) with a description of what the user wanted to accomplish. These reports help you spot gaps in your server and decide what to build next. Like a mini-user interview for agents, that informs your product roadmap.

Synthflow shipped four tools from missing capability reports. [Fionn Delahunty](/customers/synthflow), their Head of Product, asked his agent to review the last 30 days of PostHog data on MCP and suggest five skills that they were lacking, then shipped them into their public repo.

## MCP will keep changing

The modern HTTP API has been around for over 25 years, so engineers rely on it as the mature, stable standard that it is. If there's one thing we can expect from MCP, though, it's that it will keep changing. As Lucas Faria, an engineer at PostHog, put it, "we're in a world where shipping code is now very easy and fast. The hard part is still understanding where you stand."

Specifications aren't the only thing changing. Different companies are building new ways for agents to use your product through MCP.

[WebMCP](https://github.com/webmachinelearning/webmcp), a draft standard from Google and Microsoft that [Chrome is testing](https://developer.chrome.com/docs/ai/webmcp), lets your website expose tools that browser agents can call. Each tool is a JavaScript function with a natural language description and a schema, so agents know what it does and how to call it. With WebMCP, tool calls happen in the browser instead of on your server, often in the same session as a person's clicks. To measure how your product is doing, you need to capture those calls in the page and tell the agent's actions apart from the person's.

[Anthropic](https://www.anthropic.com/engineering/code-execution-with-mcp) and [Cloudflare](https://blog.cloudflare.com/code-mode-mcp/) have published a fix for agents running out of context when they load too many tools. Cloudflare calls it [Code Mode](https://blog.cloudflare.com/code-mode/): MCP servers are presented as code APIs, and agents write code to call them. If your server runs that code itself, it receives one `execute` call where it used to receive five tool calls, and per-tool analytics can't see what happened inside it.

Launching our own MCP server taught us to monitor it straight away. [Agents became our fastest-growing users](/blog/how-ai-agents-behave), and we mapped [usage trends](/mcp/leaderboard) and saw how our server handled different spec revisions.

Synthflow shipped their server with MCP Analytics from day one. With no widespread standards or benchmarks for MCP usage yet, they let the dashboard decide what to track. They shipped it without fixed hypotheses, and used MCP Analytics to see what was breaking, what was popular, and what to build next.

> "MCP is becoming a first-class interface into our product, same as our API and our UI. MCP was an experimental interface and is now a first-class interface that customers will genuinely spend most of their time [in]."
>
> – [Fionn Delahunty](/customers/synthflow), Head of Product at Synthflow
