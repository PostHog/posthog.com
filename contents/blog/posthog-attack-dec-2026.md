---
title: "PostHog got attacked. Here's what we're doing about it."
date: 2026-12-11
rootPage: /blog
sidebar: Blog
showTitle: true
hideAnchor: true
author:
    - posthog-staff
featuredImage: >-
    https://res.cloudinary.com/dmukukwp6/image/upload/posthog_attacked_0e422a308e.png
featuredImageType: full
category: PostHog news
tags:
    - PostHog news
---

Between December 6 and December 8, an attacker chained several bugs in PostHog to get into our internal systems. They were looking for secrets, and mostly they seem to have wanted AI inference keys for providers like OpenAI, Anthropic, and Google.

Attacks like this are common at the moment and several organizations are dealing with similar situations, but as an open source company we're particularly vulnerable to chained attacks. We also want to be very transparent about what happened and what we're doing about it.

## TL;DR

-   An attacker chained several vulnerabilities to get into PostHog's internal systems. Their first successful request was on December 6. Their last successful request was on December 8. We've prepared guidance on [what you should do at the end of this article](#what-you-should-do).

-   They searched our systems for secrets, and took 329 third-party AI provider keys. These keys were sent in plain text to PostHog, such as LLM traces, AI chats, and SQL queries.

-   The attacker got elevated account access and used it to view names and email addresses for 321 customers. No other data was accessed and we've contacted these customers directly.

-   In total, this affected fewer than 0.5% of organizations that use PostHog and we are actively communicating with affected organizations and third parties.

-   We've directly emailed admins and owners of affected organizations, as well as individual users. If we emailed you, follow the steps in the email. If we didn't, we've included some guidance at the end of this post to help you better secure your data.

-   We have no evidence that the attacker downloaded any customer's analytics events, session recordings, or other product data.

-   We've fixed every bug we know the attacker used and continue to monitor for further attacks. We continue to invest heavily in architectural improvements that will increase our defensibility.

## Motivation for the attack

We believe this attack was focused on accessing AI provider keys. These keys are valuable to attackers because they can use AI provider keys to run models on the owner's account without paying the bill.

The keys that the attacker took came from three sources:

-   Customers who pasted keys into the setup wizard or SQL queries.

-   Our customers' own users. Their keys were in the LLM traces that customer products sent to PostHog.

-   Our own AI features. When they summarize or group a customer's traces, they record that work in PostHog's internal project. If a trace contained a key, our copy contained it too.

When you use certain PostHog features, such as PostHog AI or AI Observability, we store the full text of prompts and responses. If you paste a key into a prompt as plain text or a product sends a trace that contains a plain text key, that key is in the data. For this reason all major AI providers (and PostHog) do not recommend sharing keys with agents in this way.

AI providers tell users to keep their API keys secret and never to share them for this reason, but we're now adding new protections to scan plain text for keys and remove them.

## How the attack worked

The attacker read our public source code to find vulnerabilities while continuously probing our application over an extended period. The majority of these probes failed but they were eventually able to chain vulnerabilities, so that each one gave access to the next.

Many software teams are seeing attacks like this right now. PostHog is more vulnerable to them than most, because of how open we are. Our code is open source, and we publish much of how we work in public. This enables others to contribute to and learn from PostHog. It also means our security has to hold up to greater scrutiny than other closed source tools.

Even so, we think it's important to remain transparent. Below you can see a full timeline of the attack and responses. All times are UTC.

We notified affected users and parties before disclosing this attack publicly so they could secure their accounts and keys. We felt it was safer to disclose the attack only after we had closed every vector we'd been attacked on. In this way we're able to minimize further disruption and work with affected users more directly.

## Timeline of events

| When (all times UTC) | What the attacker did | What we did |
| --- | --- | --- |
| December 6, 19:35 | Used a bug in our MCP server to send requests to our internal services. | Blocked the MCP server from accessing internal systems, December 8, 14:28. |
| December 7, 15:20 to 19:30 | Used the MCP server to read internal system metrics and logs. | Same fix as above. |
| December 7, 17:30 to 23:50 | Used the MCP server to reach a deprecated internal endpoint with a SQL injection bug. Ran 32 queries against our US database, and gained elevated account access. | Closed the endpoint, December 8, 13:53. |
| December 7 to 8 | Elevated their account's access level by exploiting a bug in our validation logic. Queried PostHog's internal project using that elevated access. | Limited elevated account access to PostHog email addresses, December 8, 13:16. Made sessions with elevated account access end at the first sign of theft, December 9, 01:08. |
| December 7 to 8 | Connected to one of our data warehouse servers. Searched 14 days of query logs and our internal AI traces for secrets. Ran commands on the server and read its settings and credentials. | As a precaution, blocked connections to these servers from the internet, December 8, 14:29. Changed the passwords the attacker could have used to connect to the servers directly, December 8, 16:29. Blocked the database servers from loading unverified third-party extensions, December 8, 17:22. |
| December 8, 05:56 | Made their last successful signed-in request. This was the last attempt to use elevated access and was a probe to see if credentials were still valid. | |

On December 8, out of an abundance of caution, we also:

-   Signed everyone out of PostHog in the US and the EU, at 15:28. From 15:31 to 15:41, the attacker tried old credentials against our US API. All attempts failed.

-   Blocked the network addresses that the attacker used, at 16:10.

-   Revoked all connected app tokens in the US, at 16:35. We additionally revoked 5,000 EU tokens which may have been affected at 20:41.

## What data was exposed

Our logs don't show every action that the attacker made, but wherever we're not sure we're treating data that was potentially accessed as exposed and taking action.

We know that the attacker accessed:

-   329 third-party AI provider keys from plain-text data.

-   Names and email addresses for 321 customers, which the attacker viewed with elevated account access. No secrets, keys, or other information was included in this data.

-   Some non-critical internal secrets and settings. We don't believe these present any risk, but have rotated them nonetheless.

Other data that was potentially accessed but which we have no evidence of:

-   Login sessions and connected app tokens for users in our US region, from 17:30 to 23:50 on December 7. We signed everyone out and revoked these tokens on December 8, so they no longer work.

-   AI provider keys that customers saved in AI Observability settings. These keys are encrypted, but we're treating them as exposed out of an abundance of caution.

-   Secrets that people put in plain destination fields, such as a custom webhook header. We've directly notified these users.

## What we've done

We closed the attacker's routes in. The table above shows when we closed each one.

We worked directly with each provider to revoke the small number of exposed inference keys. Here's a full list of what keys and how many were exposed.

| Provider | Keys |
| --- | --- |
| Google | 250 |
| OpenAI | 26 |
| Anthropic | 25 |
| Groq | 13 |
| OpenRouter | 12 |
| xAI | 3 |

We emailed the people who must take action:

-   760 people whose projects sent an exposed key to PostHog. Each email lists the provider and the last 4 characters of each key.

-   2,365 owners and admins of organizations that had saved AI provider keys in AI Observability settings. We can't revoke these keys, so each customer must replace them.

-   321 customers whose data the attacker viewed with elevated account access.

We rotated our own secrets. We're rotating passwords and keys for our internal systems. Where possible we've removed long-lived passwords and changed to short-lived tokens.

We temporarily disabled some features, such as the ability to trigger test emails from PostHog Workflows, while we hardened systems. We're in the process of restoring these.

## What's next

-   We'll remove secrets accidentally sent to us in plain text from AI data. When AI events arrive, a new step will remove keys and passwords before we store them. LLM traces are now redacted, query logs scrubbed, and secrets masked in internal settings.

-   We'll continue to block internal traffic by default. Each service can connect only to the systems that it needs. We've extended this to additional systems, including our MCP server and the specific vulnerabilities which enabled the attacker to elevate their access.

-   Our internal tools get less access. We removed direct access to many services and reduced the access that our internal project and main app have to our data warehouse.

-   We'll log more. Some gaps in this post exist because we had no logs for specific services and types of internal traffic, especially those where log volume would be exceptionally high. We're adding those despite the (very) large cost.

-   We're reducing sensitive data access not just from tools, but also from staff to limit exposure and decreasing visibility of secrets in our internal tools.

-   We're enforcing least-privilege database permissions. Every internal service now receives a dedicated database credential restricted solely to necessary tables, unlike the compromised service which had full read permissions across all tables.

-   We're expanding our continuous investigation tools. We were alerted to this attack via an AI-driven log investigation tool, so we're making it run continuously.

-   We're temporarily pausing all feature work to enable engineers to further harden our systems. This work will continue as long as needed and we're including further hardening responsibilities in our support rotation work.

## What you should do

If we emailed you, follow the steps in that email. They're specific to your account.

Even if you didn't get an email, everyone should also:

1. Examine the personal API keys in your [account settings](https://app.posthog.com/settings/user-api-keys) and remove those which are no longer in use to reduce risk.

2. Never put a secret in a prompt, an event, or a trace. If you did, replace that secret in the service that it belongs to. A key that you don't recognize can belong to one of your users.

3. Examine your organization members and connected services which are no longer in use and can be removed.

4. Be careful of phishing. PostHog will never ask you to send a key or a password. Our security emails come only from [security@posthog.com](mailto:security@posthog.com).

We're very sorry this happened. Protecting your data is our responsibility, and we're continuing to improve security and harden our systems with that in mind. All engineers are currently invested in actively hardening our infrastructure and their product surface areas. We're determined to learn from this attack and measurably improve our security.

If you have questions, please email [security@posthog.com](mailto:security@posthog.com) or reach out through your PostHog Slack channel if you have a managed account. Our security team is very busy continuing to harden these systems, but will reply.
