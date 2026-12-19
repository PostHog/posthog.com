---
title: How we set up our agents
sidebar: Handbook
showTitle: true
---

Most of us run AI agents all day. This page shows how the team sets up its agents, so that you can start from a setup that works.

Two other pages cover the rest. [Analyzing customer issues](/handbook/customer-success/using-ai-to-analyze-customer-issues) tells you how to check what an agent tells you. [How we use automation](/handbook/customer-success/how-we-use-automation) covers the scouts that watch your book.

## Before you start

- **Claude:** Request an invite to our team plan with the 1Password SaaS Manager app in Slack. SSO does not add you.
- **ChatGPT and Codex:** Request a seat with the 1Password SaaS Manager app in Slack. SSO does not add you here either.
- **Any other company tool your agent needs:** Request access with the 1Password SaaS Manager app in Slack, not in a channel or a DM. The steps are in [Requesting access to tools](/handbook/people/spending-money#requesting-access-to-tools).
- **Gemini and other tools:** We do not have a company plan for these. Sign up with your `@posthog.com` email, and pay with your Brex card. The full rules are in [Spending money](/handbook/people/spending-money#software).

## The parts of a setup

A setup has more parts than the model. Most of us use one tool from each row:

| Part | What it does | What the team uses |
| --- | --- | --- |
| Harness | Runs the model and gives it tools | Claude Code, Codex, and the PostHog Slack app |
| Agent workspace | Holds many agent sessions in one window | [Herdr](https://herdr.dev), [cmux](https://cmux.com), [Ghostty](https://ghostty.org), [iTerm2](https://iterm2.com), [Warp](https://www.warp.dev), and [T3 Code](https://t3.codes) |
| Editor | Shows and edits the files that agents write | [VS Code](https://code.visualstudio.com), [Cursor](https://cursor.com), [Zed](https://zed.dev), and [Sublime Text](https://www.sublimetext.com) |
| Notes | Keeps what you learn about each account | [Obsidian](https://obsidian.md) |
| Voice | Turns what you say into a prompt | [Wispr Flow](https://wisprflow.ai) and [Raycast](https://www.raycast.com) |
| Meeting notes | Records calls, so that an agent can read them | [Granola](https://www.granola.ai) |

Most of us run Claude Code with the PostHog plugin. The install steps are in [Sales & CS tools](/handbook/growth/sales/sales-and-cs-tools#ai-investigation-tools). We keep several sessions open in an agent workspace at the same time, usually one for each account or task.

- Sign in to Claude Code with the claude.ai account that our team plan invited. Do not use an API key, because API pricing costs PostHog much more for the same work. If `ANTHROPIC_API_KEY` is set in your shell, Claude Code can use it instead of your login. Run `/status` to see which one Claude Code uses.
- To work in a customer's project through the MCP, use the PostHog plugin in Claude Code. The `claude.ai` connector always signs in as you, and you cannot pick a project. Follow the [rules for impersonating users](/handbook/company/security#impersonating-users).

## Herdr and PostHog's shared pieces

[Herdr](https://herdr.dev) is an agent workspace that you change by asking your agent. It shows which agents need you, keeps them running when you close the window, and puts every machine in one sidebar. It also has a phone app. Many people at PostHog moved to Herdr in late 2026.

[PostHog/herdr](https://github.com/PostHog/herdr) is a public repo of Herdr layouts and mods that people at PostHog made and share. Each layout or mod in the repo is a piece. To install pieces:

1. Clone the repo with `git clone https://github.com/PostHog/herdr.git`.
2. In the repo folder, run `./install.sh`. The first run asks which pieces you want.
3. Press `cmd-shift-l` to switch to a layout.

Run `./install.sh` again to get your teammates' changes. Start with these pieces:

| Piece | What it gives you |
| --- | --- |
| `claude-usage` | Your live Claude plan limits |
| `resume-agents` | Claude Code sessions that come back after a restart |
| `piece-picker` | A dialog that turns pieces on and off |

The repo is public, so keep customer data, tokens, and internal URLs out of any piece that you add, including its screenshots.

## Building your own setup

Over time, each CSM finds the best setup that works for them. The fastest way to build your own is to start from someone else's, and adapt it to what works for you. Setups are often shared in <PrivateLink url="https://posthog.slack.com/archives/C08M011SBCM">#team-customer-success</PrivateLink>. A few great examples are below. Tools change fast, so ask the person what they use now.

- <TeamMember name="Ella Cullen" /> uses Herdr with a custom CS layout. The account cards show how long since Ella last touched each account. A to-do list starts a Claude helper for each new item. Call prep opens 10 minutes before each customer meeting.
- <TeamMember name="Jake Sciotto" /> runs Claude Code in Herdr and iTerm2. Jake uses Sublime Text and VS Code for files, Obsidian for notes, Raycast for dictation, Granola for calls, and <a href="https://talyn.dev">Talyn</a> for agent sessions in the cloud.
- <TeamMember name="Luke Baber" /> runs Claude Code in cmux, for its hotkeys, built-in browser, and alerts. Luke dictates observations about an account with Wispr Flow, and Claude turns them into notes for Obsidian. To learn a topic, Luke explains it back as if to a customer, and Claude checks the explanation.
- <TeamMember name="Sebastian Muriel" /> uses cmux for its vertical tabs, and Wispr Flow for dictation.
- <TeamMember name="Andre de Vries" />, <TeamMember name="Ryland Bowles" />, and <TeamMember name="Christophe Eynius Tranberg" /> use Ghostty. Christophe also uses Warp.

## Models and effort

Effort sets how much the model thinks, checks, and tests before it answers. As of December 2026:

- **Opus 5.5** is the default for most work. Use low effort for drafts, medium for everyday work, and high to investigate a customer issue.
- **Fable 5.2** is for a hard, vague problem that runs on its own for a long time. Give it one large goal and a clear definition of done, then leave it to work. Use high or max effort.
- **Pair them.** Let Opus do the first analysis. Then give Fable the result and ask which paths nobody has checked yet.
- **Higher effort does not make the output correct.** It finds more edge cases, but it does not fix a wrong approach. Check high-effort output the same way as any other output.

To set effort in Claude Code, use `/effort`. In the PostHog Slack app, name the model and the effort in your message, for example "use fable, with max effort."

## Move your setup to another harness

Your setup has four parts: the instructions file, your skills, your MCP servers, and the agent's memories. Claude Code reads `CLAUDE.md`, and Codex and Cursor read `AGENTS.md`. The agents can do most of the move:

1. In your current harness, ask the agent to write all four parts to a new repo. Ask it to add a README that tells another agent how to set itself up.
2. Install the PostHog plugin in the new harness. The [plugin README](https://github.com/PostHog/ai-plugin#installation) has the steps for each harness.
3. Open the new harness in that repo, and ask it to set itself up from the README.
4. Ask the new agent to turn the old memories into skills. A new harness does worse until it has them.
5. Run one task that you know well in both harnesses, and compare the results.

## Keep your setup current

Each new model changes what works. Instructions, skills, and guardrails that you wrote to patch an older model can raise cost or slow down the next one. Anthropic covers these patterns in [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/).

### Run a prompt audit after model updates

In Claude Code, update the CLI and start a session:

```bash
claude update
claude
```

Inside the session, run `/doctor prompt-audit` to audit your `CLAUDE.md` files and skills. That command does not read settings files, so review your hooks yourself and trim any extra instructions or checks they inject.

If you maintain a custom harness or unattended workflow on the Claude API, run `/claude-api prompt-audit` and `/claude-api harness-audit` in that repo instead. For other providers, give your agent the new prompting guide and ask it to audit your instructions file, skills, and hooks. Read the diff before you keep any change, then run one task you know well and compare the result before and after the trim.

### What to trim and what to keep

| Area | Trim | Keep |
| --- | --- | --- |
| Verification | Rituals like "double-check your work" and intermediate reviews after every tool call | One check on finished work against clear completion criteria, plus rules that check facts before they go to a customer |
| Effort | ALL-CAPS boosters (`IMPORTANT`, `MUST`, `CRITICAL`) and scripted reasoning tags, which can cause Opus 5.5 to decline requests | `/effort` to control depth. Raise effort before adding more rules |
| Process guidance | Rigid step-by-step scripts and blanket rules with no context | The goal, why it matters, and rules that state when and why they apply |
| Sub-agents | Mandatory delegation and fixed org-chart roles | One agent with skills by default, plus clear criteria for when delegation pays off |
| Tools (custom harnesses) | Overlapping single-purpose tools | General tools with simple interfaces, such as shell or SQL, plus narrow tools for hard safety boundaries |
| Limits and feedback (custom harnesses and scouts) | Undersized token budgets and hidden timeouts that cause early stops | Visible time and token limits, hard approval backstops, and a way for unattended agents to log missing files, broken credentials, or silent tool failures |

### Follow model updates

To see each prompting guide when it ships, add the [claude.dev feed](https://claude.dev/rss.xml) and the [OpenAI Developers feed](https://developers.openai.com/rss.xml) to a Slack channel with the [RSS app](https://slack.com/help/articles/218688467-Add-RSS-feeds-to-Slack). To see what other people at PostHog learn about a new model, read the `#dev-ai` channel.

## Daily use cases

| Task | Ask your agent | What it uses |
| --- | --- | --- |
| Prepare for a call | "Prep me for my call with Acme. Cover usage and spend changes in the last 30 days, open tickets, and recent Slack threads." | PostHog, Slack, and Granola MCP servers |
| Explain a usage or bill change | "Why did Acme's feature flag requests double after March 3? Show every query you ran." Use high effort. | PostHog MCP |
| Query an account's production data | "Use the querying-production-databases skill to count Acme's events by type for last week." | <PrivateLink url="https://us.posthog.com/project/2/skills/querying-production-databases">querying-production-databases</PrivateLink> skill |
| Draft a customer reply | "Draft a reply to this thread. Use only facts that you checked in this session." Use low effort. | Slack MCP |
| Fix a docs or product bug | "@PostHog open a PR that fixes this" in the Slack thread. | PostHog Slack app |

<TeamMember name="Christophe Eynius Tranberg" /> owns the querying-production-databases skill. If you cannot open it, ask Christophe for access.

Check every answer before it reaches a customer. [Analyzing customer issues](/handbook/customer-success/using-ai-to-analyze-customer-issues) tells you how.
