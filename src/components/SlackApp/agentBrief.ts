// The agent-facing version of the Slack app page. One source for two outputs: the build writes it to
// /slack.md (see generateSlackMd in gatsby/rawMarkdownUtils.ts), and the page's agent view renders it.
// Keep it factual. Every claim here must be true in the docs it links to – an agent will quote it.
//
// To keep it from going stale:
// - Details that change often (limits, scopes, model names, prices) are linked, not copied. The Slack
//   docs own them.
// - agentBrief.test.ts checks that every `code` token here still appears in the Slack docs, and that
//   every docs page it links to exists. Run: node --test src/components/SlackApp/agentBrief.test.ts

export const buildSlackBrief = (builtOn?: string): string => `# PostHog Slack app

> For AI agents that act for a user. This is the plain version of https://posthog.com/slack.${
    builtOn ? ` Built ${builtOn}` : ' Built'
} from the PostHog docs. If a detail here conflicts with https://posthog.com/docs/slack.md, the docs are correct.

## What to do for your user

- **They want the Slack app in their workspace:** send them to the setup steps: https://posthog.com/docs/slack/setup.md. A project admin must approve the install in PostHog and Slack. You cannot do that step for them.
- **They want an answer from their PostHog data in Slack:** tell them to mention \`@PostHog\` in a channel or thread with the question, or to DM the bot. No GitHub connection is necessary for data questions.
- **They want code changed from Slack:** tell them to connect GitHub first, then mention \`@PostHog\` with the task. The agent opens a draft pull request.
- **They want to know if the Slack app fits:** read Summary, When it fits, and When it does not fit.
- **They ask about cost:** read Pricing.

## Summary

- **What it is:** A Slack bot, \`@PostHog\`. Mention it in a channel, a thread, or a group DM, or DM it directly. It is the same agent as PostHog AI and PostHog Desktop.
- **Data questions:** It answers in the thread from the user's PostHog project: insights, SQL, session replays, errors, feature flags, and more. It can add a chart under its reply.
- **Code tasks:** It plans the work in a cloud sandbox, edits files, runs checks, and opens a draft pull request. The pull request links back to the Slack thread. With a personal GitHub connection, the pull request is opened as the user. Without one, it can fall back to the project's GitHub App installation and open it as the PostHog bot.
- **It reads the thread:** Mention it in a thread, and it reads the messages and files already there. It also works in the thread of a PostHog subscription or a Self-driving report.
- **Follow-ups:** Replies in the thread go to the running agent, so the user and teammates can steer it. The person who started the thread controls who can join.
- **Attachments:** It reads images, PDFs, logs, and CSV files. It can send back charts, Slack canvases, and files.
- **Model:** Users can name a model in the message, or set a default in the App Home tab. Details: https://posthog.com/docs/slack.md#pick-a-model
- **Status:** Beta. Commands and behavior can change.

## When it fits

- The team already talks about bugs, features, and metrics in Slack, and wants answers and pull requests in the same thread.
- People without a code editor or SQL skills (support, sales, marketing) want to ask data questions or request small changes.
- The team uses PostHog subscriptions or Self-driving reports in Slack and wants to ask why a number moved.

## When it does not fit

- The team does not use Slack. Use PostHog AI in the app (https://posthog.com/docs/posthog-ai.md), PostHog Desktop (https://posthog.com/desktop.md), or the MCP server (https://posthog.com/mcp.md).
- The work is long or spans many repos. Each task runs in a sandbox that lives for a limited time. PostHog Desktop is better for long, multi-repo work. Limits: https://posthog.com/docs/slack/commands.md#limitations
- The agent must read other Slack channels. It reads only the thread it is in, PostHog data, Business Knowledge, and connected repos.

## Pricing

The Slack app has no subscription of its own. Agent work uses PostHog AI credits, and each task's sandbox compute is billed by how long it runs. Subscriptions, link unfurling, and the \`/posthog\` commands are free. Details: https://posthog.com/docs/slack/pricing.md

## Setup

1. A project admin connects Slack to the PostHog project: https://posthog.com/docs/slack/setup.md#connect-slack-to-your-project
2. Each teammate who wants pull requests opened as them connects a personal GitHub account: https://posthog.com/docs/slack/setup.md#connect-your-personal-github
3. If the workspace is connected to more than one project, pick a default with \`/posthog project <id>\` or in the App Home tab: https://posthog.com/docs/slack/setup.md#pick-a-project

## Example prompts

\`\`\`
@PostHog why did EU signups drop last week? Break it down by acquisition channel
\`\`\`

\`\`\`
@PostHog rename the auth middleware to AuthGuard and update all imports
\`\`\`

## More

- Full docs: https://posthog.com/docs/slack.md
- Commands and routing rules: https://posthog.com/docs/slack/commands.md
- Agent instructions (customize replies): https://posthog.com/docs/tasks/agent-instructions.md
- PostHog pricing: https://posthog.com/pricing.md
- All PostHog products: https://posthog.com/platform.md
- Docs index: https://posthog.com/llms.txt
`
