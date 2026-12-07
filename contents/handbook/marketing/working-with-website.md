---
title: Working with the website team
sidebar: Handbook
showTitle: true
---

The website is owned by <TeamMember name="Eli Kinsey" /> and <TeamMember name="Ian Matson" />. For general questions or quick updates, the best place to start is the `#posthogdotcom` Slack channel.

Before you make a change, read [Which website changes need approval?](/handbook/engineering/posthog-com/issue-or-pr). It is the full guidance on which changes you can ship yourself and which ones need approval from the <SmallTeam slug="website">website team</SmallTeam>. In short: content changes go through normal review, everything else needs a member of the website team to approve it before it's merged.

For larger pieces of work — a new product page, a significant copy overhaul, a new landing page — there's a more structured process to follow.

> **Why can't I vibecode?** You can, but vibecoded stuff tends to be harder for the <SmallTeam slug="website">website team</SmallTeam> to review and has a tendency to not work well with some existing systems.

## Requesting large website changes

**1. Draft the content in a Google Doc**

Start with words, not designs. Write out the full copy, structure, and any specific requirements. This gives the <SmallTeam slug="website">website team</SmallTeam> something concrete to work from, and keeps early-stage feedback focused on what matters: the message.

**2. Submit it to the <SmallTeam slug="website">website team</SmallTeam> as a GitHub issue**

Open an issue in the [posthog.com repo](https://github.com/PostHog/posthog.com) using the [website request template](https://github.com/PostHog/posthog.com/issues/new?template=website-request.md) and link your Google Doc. Include:

- A brief description of what you're trying to achieve and why
- A link to your Google Doc 
- Any relevant context or references
- Your timeline and deadline, if there is one

**3. The <SmallTeam slug="website">website team</SmallTeam> builds from that and opens a PR**

Once the issue is picked up, the <SmallTeam slug="website">website team</SmallTeam> will build the page. They'll open a PR and tag you when it's ready for review so you can give feedback on changes. 

**4. Review and give feedback from the PR**

Review the PR, leave comments, and iterate from there. This is the right moment to give design and layout feedback — not before, when things are still just ideas.

> **Curious about your request?** Issues get triaged onto the [website project board](https://github.com/orgs/PostHog/projects/131), which tracks all of the team's tasks. 

## Why this process

This approach is designed to stop time being spent on designs that don't get used. It also keeps the dynamic clear: the PMM team hands off, the <SmallTeam slug="website">website team</SmallTeam> builds, and everyone can feedback. 

We don't want to overbake or complicate this process. This is as simple as it can be and as complex as it needs to be.
