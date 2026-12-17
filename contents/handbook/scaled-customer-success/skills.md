---
title: Skills
sidebar: Handbook
showTitle: true
---

These are the skills the <SmallTeam slug="scaled-customer-success">Scaled Customer Success team</SmallTeam> has built for work we do over and over, like researching an account before we write to it or following up after a call. The two you run yourself draft and never send: you read, edit, and send whatever they write. The rest are run by a workflow or a scout, and nobody runs them manually.

| Skill | Use it for | Where it lives | Owner |
|---|---|---|---|
| [Customer deep dive](#customer-deep-dive) | Researching an account before an email, a reply or a call | [PostHog/skills](https://github.com/PostHog/skills/tree/main/skills/team/onboarding/posthog-customer-deep-dive), as a Claude Code plugin | <TeamMember name="Daniel Danilov" showOnlyFirstName /> |
| [Customer call follow-up](#customer-call-follow-up) | The follow-up email after a customer call | The skills store on our internal PostHog project | <TeamMember name="Magda Olszewska" showOnlyFirstName /> |
| [Onboarding setup audit](#onboarding-setup-audit-and-value-audit) | The setup and cost notebook a new account gets with email 1 of the onboarding sequence | The skills store, run by the `Onboarding:: Email sequence` workflow | <TeamMember name="Daniel Danilov" showOnlyFirstName /> |
| [Onboarding value audit](#onboarding-setup-audit-and-value-audit) | The notebook on getting more out of PostHog that goes with email 2 | The skills store, run by the `Onboarding:: Email sequence` workflow | <TeamMember name="Daniel Danilov" showOnlyFirstName /> |
| [Scaled CS signals](#scouts) | Finding unowned accounts above $20k ARR that just showed a billing moment | The skills store, run once a day by a scout | <TeamMember name="Magda Olszewska" showOnlyFirstName /> |
| [Survey responses](#scouts) | Making sure a person sees a negative product survey response from an account nobody manages | The skills store, run every weekday by a scout | <TeamMember name="Magda Olszewska" showOnlyFirstName /> |

When you build a skill the rest of the team should use, add a row and a section here.

## Customer deep dive

The customer deep dive is a Claude Code skill the <SmallTeam slug="scaled-customer-success">Scaled Customer Success team</SmallTeam> uses to research a PostHog account before emailing it, replying to it, or joining a call with it. You give it an email address or an account, it pulls everything PostHog knows about that account, and it hands back a draft email or a call-prep brief in chat for you to review.

It lives in the [PostHog/skills repo](https://github.com/PostHog/skills/tree/main/skills/team/onboarding/posthog-customer-deep-dive), and the [README](https://github.com/PostHog/skills/blob/main/skills/team/onboarding/posthog-customer-deep-dive/README.md) there carries the full setup. This section covers what it does and how we use it.

### What it does

The skill resolves whatever you hand it to an account in [Customer Analytics](/docs/customer-analytics/start-here), then reads the account across the sources onboarding already works from:

- The account in Customer Analytics: pipeline stage, eligibility, health score, who holds the account (onboarding, CSM, AE), notes and support tickets.
- What onboarding already did: which `Onboarding::` workflow emails went out and when, and the email sync's record of every thread with the customer.
- Usage and billing from our internal project: product usage over time, the latest invoice against the forecast, billing limits and whether a limit is actually cutting data off, credits and contract dates.
- Product setup per product the account pays for or uses: event mix, identity calls, replay and error volume, flags and experiments, the data warehouse.
- A scan of the customer's public website for the PostHog snippet, its config, and the competing tools installed beside it.
- Optional sources if you connect them: Gong call transcripts, the booking-form answers in your calendar invite, the full body of an email thread in Gmail, Clay enrichment, Slack.

It runs these reads in parallel through subagents, reconciles what they return, and then checks every product claim it plans to make against a live search of the PostHog docs before it writes anything.

### What it produces

The skill picks an output from the account's state. If you ask for something specific, your ask wins.

| Output | When | What you get |
|---|---|---|
| First-touch email | New account, nothing sent yet by hand or by the email sequence | Ranked contacts, cost-first findings, a short outreach email |
| Follow-up email | We reached out, no reply | What changed since the last email, what they acted on, one or two new angles |
| Reply | They wrote back with a question | Their questions answered in order, one paragraph each |
| Call-prep brief | A real meeting is on the calendar | A full internal brief organized around what they said they want from the call, six optimization checks, health flags, and a ready-to-paste prompt for a PostHog AI notebook |
| Account brief | We shouldn't be emailing this account: opted out, held by a CSM, AE or TAM, referred to sales, not eligible, or a teammate is already in touch | The research, the reason there's nothing to send, and who to loop in |

Every output starts with the same header: pipeline stage, what onboarding sent and when, health score, renewal date, last bill against the forecast, paid products, limits set and limits biting, the people on the account, user counts, and links to the org, the account, and its usage dashboard.

Every recommendation in a customer-facing draft carries a link to the docs page it came from.

### When to use it

- Before the first email to an account in the onboarding queue.
- Before a follow-up, to see what changed and whether they acted on the last email.
- When a customer replies with a question about their bill or their setup.
- Before any customer call. This is where it helps the most, because the brief keeps every number in full and you can't go back for a figure mid-call.

You don't need it for a one-line nudge on a thread you already know well.

### Install

It's a Claude Code plugin in the `PostHog/skills` repo. A copy also sits in the skills store of our internal PostHog project, which is what PostHog's own cloud runs, like the `@PostHog` Slack app, pick up for its owners. On your own machine, install the plugin. Pick one route, then restart Claude Code.

In a Claude Code session:

```
/plugin marketplace add PostHog/skills
/plugin marketplace update PostHog-skills
/plugin install posthog-customer-deep-dive@PostHog-skills
```

Three things trip people up. The marketplace name is `PostHog-skills` with the capitals. Run the `update` line even on a first install, since install reads your local cached copy of the marketplace. And nothing applies until you restart.

Or copy the folder instead:

```bash
git clone https://github.com/PostHog/skills.git
mkdir -p ~/.claude/skills
cp -r skills/skills/team/onboarding/posthog-customer-deep-dive ~/.claude/skills/
```

Updates are never automatic. The skill checks its own version against the published one at most once a day and prints the update commands when you're behind (`/plugin marketplace update PostHog-skills`, then `/plugin update posthog-customer-deep-dive@PostHog-skills`).

### Setup

Two things are required:

1. **The PostHog MCP**, signed in with your PostHog staff account. Register it with `claude mcp add --transport http posthog https://mcp.posthog.com/mcp -s user`, then run `/mcp` to log in ([docs](/docs/model-context-protocol/claude-code)).
2. **Your own personal API key on US**, read-only is enough ([docs](/docs/api/personal-api-keys)), plus one on EU if you work EU accounts. US and EU are separate instances, so a US key won't work on EU. Without the EU key, EU accounts still run, but their raw event reads come back as unavailable instead of measured.

Make your own keys. A personal key carries the identity of whoever created it, so using a colleague's attributes your queries to them and gives you their access instead of yours.

Everything else is optional and gets skipped when it's set to `none`: Gong, your work calendar, Gmail, Clay, the GitHub CLI and Slack. On the first run the skill checks what you have, asks only for what it can't detect (your calendar ID and booking link), and writes your values to a personal config file outside the skill folder, so an update never overwrites them.

The README has a numbered section for each tool, most ending with a check that proves it works.

### Running it

```
/posthog-customer-deep-dive someone@example.com
```

It also takes a domain, an account name, a PostHog org ID or a Customer Analytics account ID. Plain language works too: "prep me for my call with example.com tomorrow", "help me reply to this", "deep dive on example.com".

A typical call-prep run looks like this:

1. You run it with the customer's email the day before the call.
2. It resolves the account, reads the calendar invite for the booking-form answers, and fans out the reads.
3. It splits whatever the customer said they want from the call into separate goals and writes a section per goal, in their words. A goal the data can't answer still gets a section saying what to ask on the call.
4. It verifies each product claim against the docs, then writes the brief into chat, followed by a prompt you can paste into a PostHog AI notebook in the customer's project.
5. A closing note lists what it skipped and why, and how many claims it checked against a fetched docs page.

### Guardrails

- **It never sends, posts or writes anything.** No email to a customer, no account property, note, task, tag or workflow in PostHog, nothing in Salesforce. Every output lands in chat for you to read, edit and send yourself. When the pipeline needs a manual change, like a referral tag or an opt-out, it reminds you to make it.
- **Every number comes from a query it ran in that run, and every product fact from a docs search it ran in that run.** Nothing from memory. Derived figures show their arithmetic so a slipped digit is visible. Where it can't verify something, it gives you the question to ask the customer instead.
- **A claim about the customer's code quotes the code.** Usage data shows an effect, so the skill only names a cause, like an identity or billing setup, when the site scan found the code behind it.
- **Opted-out accounts get no onboarding email**, even if you ask for one. You get an account brief instead. A reply to a billing or support question they asked is still allowed.
- **It flags and never blocks.** If an account looks already handled (a CSM on it, a teammate's live thread, a terminal stage), the flag leads the output and the research still runs in full.
- **It surfaces disagreements between sources** with both figures, instead of picking one.
- **Product state is never written into the skill.** Prices, tiers and where a setting lives are searched live every run.

### Known limits

- **It depends on data that changes.** Customer Analytics, the onboarding model behind it, the email sync and the `Onboarding::` workflows are all still being built, and warehouse tables change too. A read that comes back empty can be a stale query rather than a real zero, and the skill says when it couldn't measure something.
- **It's a draft tool, not an autopilot.** A human reads every output before anything reaches a customer.
- **Some reads are out of reach without impersonation**, like a customer's own replay and heatmap tables on US, or Actions and property definitions on EU. The skill names these gaps, and you can fill them yourself with the [impersonation toolkit](https://github.com/PostHog/skills/tree/main/skills/team/customer-success/impersonation-toolkit).
- **The email sync only keeps a short snippet of the latest message.** For the full thread it needs Gmail, and Gmail only reads your own mailbox, so a teammate's thread needs their copy.
- **Call prep is the heaviest run.** It fans out many reads plus a verification pass and shares query capacity with anyone else running it, so don't start it in the minutes before the call.

### How it was built

The first version shipped on August 17, 2026 with the rules that still hold it together: it only drafts, every number comes from a query run in that run, every product claim is checked against a live docs search, and the reads run in parallel through subagents. Prices, tiers, and where a setting lives are never written into the skill, so they can't go stale.

Version 1.1.0 added the daily version check. Version 2.0.0, on October 20, 2026, rebuilt it on PostHog alone after we left Vitally. That's when it could first see what onboarding itself had sent, and when your personal config moved outside the skill folder so an update can't overwrite it. Most releases since have been small fixes from real runs.

### How to maintain it

- **When the data changes, the skill changes.** It reads Customer Analytics, the `onboarding_accounts_v8` model, the `Onboarding::` workflows, the email sync, and warehouse tables, so a changed stage value, property, column, or workflow step means a fix in the skill.
- **Bump `version` in the skill's `.claude-plugin/plugin.json` in every PR.** `claude plugin update` compares that string and nothing else, so without the bump nobody's installed copy updates.
- **Republish the store copy after a merge.** The copy the `@PostHog` Slack app runs doesn't follow `main`. The [README](https://github.com/PostHog/skills/blob/main/skills/team/onboarding/posthog-customer-deep-dive/README.md#maintaining-this-skill) says what to publish and what to leave alone. Only the store copy's owners (Daniel, Magda, Jordan, and Mark) can publish it, so ask one of them.
- **Say in the PR how you checked it.** Run a query or script change on real accounts first, and name what you didn't run.

### How to improve it

Run it on a real account and note what it got wrong. Fix the rule that failed, in the file that owns it, and don't add an exception next to it. Write down the shape of the data, like a join key, and never the state of the product, like a price. Then open a small PR on [PostHog/skills](https://github.com/PostHog/skills) with the fix, the version bump, and how you checked it. If you'd rather not make the change yourself, open an issue or post what you saw in `#team-scaled-customer-success`.

### Who to ask

[Daniel](/community/profiles/34722) maintains the skill. Ask in `#team-scaled-customer-success`, or open an issue on the [PostHog/skills repo](https://github.com/PostHog/skills).

## Customer call follow-up

The customer call follow-up skill (<PrivateLink url="https://us.posthog.com/project/2/skills/customer-call-followup">`customer-call-followup`</PrivateLink> in the skills store) writes the email after a call. It turns the call transcript into a recap with the recording link, answers to the open questions and the docs the customer needs, and hands it over as a page you paste into Gmail.

### What it does

- Finds the meeting and every external attendee through your calendar, Granola or Gong, and puts all of them on the To line.
- Reads the Granola transcript, or Gong's for older calls, and pulls out what you covered and anything you promised to follow up on. If there's no transcript anywhere, it says so and stops.
- Answers the open questions with a link to the exact docs page, searches Slack for how a feature behaves, and queries the customer's own PostHog project for questions about their setup. Anything it can't answer confidently gets flagged instead of guessed.
- Picks resources that match what you discussed, plus the PostHog AI prompt library, the MCP, one to three videos on how we use PostHog, the booking link and the feedback survey.

### What you get

A plain HTML page with the email on it. A note at the top lists the recipients, the subject (`PostHog's meeting - summary`) and every `[link]` placeholder you still fill in by hand, like the Gong share link for the recording. Select everything below the line, copy it, and paste it into a Gmail compose window. Pasting from the page keeps every link direct, where a Gmail draft would turn them into google.com redirects.

### Setup

It's in the skills store on our internal PostHog project, and it runs in an agent with Granola, Gong, Google Calendar, Slack and the PostHog MCP connected. Gmail is optional and only adds context from earlier threads.

The booking link, the survey link, the videos and the sign-off are Magda's, so swap in your own before you use it.

### Guardrails

- **It never sends an email and never creates a Gmail draft.** The paste page is the whole deliverable.
- **No invented links or facts.** Every link comes from its standing list or a docs search.
- **Internal context stays internal.** Anything it learns in Slack goes into the email as a clean answer for the customer, never as a quote.

### Who to ask

[Magda](/community/profiles/33065) maintains the skill. Ask in `#team-scaled-customer-success`.

## Onboarding setup audit and value audit

`onboarding-setup-audit` and `onboarding-value-audit` are the two skills PostHog AI runs to write a notebook for an account in the onboarding sequence. Nobody runs them manually. The `Onboarding:: Email sequence` workflow starts the setup audit before email 1 and the value audit before email 2, waits 30 minutes, and links the notebook in the email if it's ready in time. If it isn't, or the organization hasn't approved AI data processing, the account gets the standard email, which links a PostHog AI prompt the customer can run themselves.

Both run with read-only access inside one of the customer's projects, the organization's most active one. They look at the last 30 complete days, grade each area red, yellow, or green, and save the notebook in that project.

| Skill | Goes with | What it checks | What the customer gets |
|---|---|---|---|
| `onboarding-setup-audit` | Email 1 | The bill by product where billing is readable, event mix, anonymous and identified events, replay volume, double-fired events, revenue event properties, and error noise | A "PostHog setup audit" notebook that ends with up to five actions, each with the number it moves, the exact change, and how to check it worked |
| `onboarding-value-audit` | Email 2 | Whether their events can answer the questions their business likely has, group analytics for a B2B product, which PostHog products they use, and how much the team builds insights and dashboards | A "What else your PostHog data can tell you" notebook with next steps and ways to get more out of what they already capture |

Neither audit can read project settings, capture settings, ingestion warnings, or whether a feature flag is switched on, and the value audit can't read billing. Neither estimates what it can't read, and the setup audit's notebook lists what it didn't cover.

[Daniel](/community/profiles/34722) owns both. They live in the skills store on our internal project (<PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-setup-audit">setup audit</PrivateLink>, <PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-value-audit">value audit</PrivateLink>), with a second copy on our EU project that the workflow uses for EU accounts. Publish every change to both. Keep each one a single file: the audit endpoint refuses a skill with extra files.

## Scouts

A scout is an agent that PostHog runs on a schedule in our internal project. Ours only record what they find, and an `Onboarding::` workflow reads each record and acts on it. Neither scout sends an email, posts to Slack, or changes an account itself.

- **Scaled CS signals** (<PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-scaled-cs-signals">`onboarding-scaled-cs-signals`</PrivateLink>, once a day) watches accounts above $20k ARR with a next bill above $1,000, no CSM, TAM, AE, or Growth owner, and no Startup or YC plan. It records one when the account shows a billing moment: a billing-page session where someone hit friction or changed a setting, repeated checks of their billing limits, a usage spike that is also a billing spike, a billing limit set, or a billing limit hit. It records at most one moment per account per run and never the same moment twice in 30 days. `Onboarding:: Scaled CS intervention` then sends the check-in email and moves the account to `Onboarding Intervention`.
- **Survey responses** (<PrivateLink url="https://us.posthog.com/project/2/skills/onboarding-survey-response-tasks">`onboarding-survey-response-tasks`</PrivateLink>, every weekday) reads negative product survey responses from accounts with no CSM, TAM, or AE. For an account at `1. New Account` or `2. Onboarding Initiated`, `Onboarding:: Survey response tasks` creates a task for the Onboarding specialist, or for Magda when there is none. For an account above $20k ARR with a next bill above $1,000 that isn't at either stage and isn't on a Startup or YC plan, a second workflow posts a summary in `#team-scaled-customer-success` with a draft reply in its thread. Once one of us emails the respondent, the account moves to `Onboarding Intervention`.

[Magda](/community/profiles/33065) owns both scouts. Ask in `#team-scaled-customer-success`.
