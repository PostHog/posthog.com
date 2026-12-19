---
title: HogDesk
sidebar: Handbook
showTitle: true
---

HogDesk is a support UI we built for ourselves. It sits on top of PostHog's [Support product](/docs/support). It allows us to adapt PostHog's Support product to exactly how we do support, without changing how it works for every other user. It started as a hackathon project in 2026, and we've been using and building on it since.

It's also our vision of how support teams will work in the future. Instead of a support tool that keeps adding settings, plugins, and integrations to suit every team, you fork the tool and change the code until it fits exactly how your team does support.

## Why we have it

- We're a team of engineers, so when we see a way to improve our tool, HogDesk lets us change it to fit exactly what we need. Adding a button, a sidebar card, or a shortcut to HogDesk is usually a small PR.
- Our team uses AI a lot to investigate support issues, so HogDesk puts AI chats and workflows right next to the ticket, along with as much context as we can get. AI does the context, humans handle conversation, and humans get to shape the tool.
- It's a testing ground for new features and ways of working. When something works well in HogDesk and would help every customer, it sometimes gets moved over to the Support product. Because it runs on the Support product's API, we also use our own product all day and tend to notice the rough edges first.

## How it works

- There's no backend. It's a single-page web app, you log in with your PostHog account, and it calls the PostHog API as you. So you can only see what your account can already see.
- The code is split in two. There's a generic core, and a "customizations" layer that holds everything specific to how our team works.
- You can use PostHog AI directly next to a ticket. It runs through PostHog, in a restricted sandbox.
- We track feature usage (in PostHog, obviously).

## How we maintain it

Anyone at PostHog can open a PR to change HogDesk. We also have the Slack channel <PrivateLink url="https://posthog.slack.com/archives/C0B4F70U140">#project-hogdesk</PrivateLink> where you can share bugs and ideas.

There are a few automated processes running to keep it healthy:

- **Weekly upstream review (Mondays).** HogDesk depends completely on PostHog's API, so a change upstream can quietly break something. Each week an AI agent goes through the relevant changes, posts a summary in the channel (what's broken or drifted, new things we haven't adopted, what's still open, what it couldn't verify) and opens a draft PR with any small fixes.
- **Weekly changelog (Fridays).** Posts in Slack what shipped that week, split into new, fixed, and improved.
- **Feature usage review.** Every feature fires a usage event, and every month an automatic report suggests features that are highly used (and could be promoted in the UI) or aren't being used, and should be reviewed for removal.
- **Security monitoring.** A security bot keeps an eye on the repo for any potential issues.

## Getting started

Ask in <PrivateLink url="https://posthog.slack.com/archives/C0B4F70U140">#project-hogdesk</PrivateLink> for the link and log in with your PostHog account, there's nothing to install. If something's missing or annoying, say so in the channel, or just open a PR.
