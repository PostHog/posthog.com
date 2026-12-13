// The plain version of /cli for agents. The build writes it to /cli.md, and the page's agent view shows it.
// Every claim must be true in the docs it links to. Link details that change, and don't copy them.
// hog explains its own setup steps in its output, so this brief sends agents to `hog setup` and stops there.
import { INSTALL_OPTIONS } from './install.ts'

// The first option (the install script) goes in its own block. The others are a list.
const [primaryInstall, ...otherInstalls] = INSTALL_OPTIONS
const installLines = otherInstalls.map(({ file, code }) => `- ${file}: \`${code}\``).join('\n')

export const buildCliBrief = (builtOn?: string): string => `# hog, the PostHog CLI

> For AI agents that act for a user. This is the plain version of https://posthog.com/cli.${
    builtOn ? ` Built ${builtOn}` : ' Built'
} from the PostHog docs. If a detail here conflicts with https://posthog.com/docs/cli.md, the docs are correct.

## What to do for your user

- **They want PostHog in their app:** install hog, then run \`hog setup\` in the folder of the app. Follow the steps that \`hog setup\` gives you until it reports that PostHog is connected. See Install.
- **They want to query their data or change PostHog from the terminal:** log in with \`hog auth login\`, then use \`hog query run\` or \`hog api call\`. See Use PostHog.
- **They want readable stack traces from CI:** see Use PostHog in CI.
- **Your client has no shell:** use the PostHog MCP server instead: https://posthog.com/mcp.md

## Install

\`\`\`bash
${primaryInstall.code}
\`\`\`

Other ways to install:

${installLines}

The install script puts hog in \`~/.local/bin\`.

To run hog once without installing it, use \`npx hog\`.

Then, in the folder of the app:

\`\`\`bash
hog setup
\`\`\`

\`hog setup\` does one step, then tells you the next step. Run it again after each step. When a step needs the person, such as a login in the browser, give them the link from the output, then run \`hog setup\` again.

## How hog works with agents

- **Output:** hog detects a coding agent and prints JSON. To choose the format, pass \`-o text\` or \`-o json\`.
- **Errors:** each error has a hint that names the command to run next.
- **Login:** \`hog auth login\` prints a link and a code, and exits. Give both to the person. After they approve in the browser, run \`hog auth login --wait\`. For read access only, add \`--read-only\`. For EU Cloud, add \`--region eu\`.
- **Exit codes:** 0 means the command worked. 1 means it failed. 2 is a usage error. 3 means a person has to act, so stop and ask them. 4 means the work is still running, and the output names the command that continues it.
- **Discover commands:** \`hog commands -o json\` lists every command, its options, and the scopes it needs.
- **Skills:** \`hog skills search <keywords>\` finds a step-by-step guide for a task, and \`hog skills read <skill>\` reads it.

## Use PostHog

| Command | What it does |
| --- | --- |
| \`hog query run\` | Runs a SQL query on the project's events |
| \`hog api search\` | Finds a tool in the PostHog MCP tool catalog |
| \`hog api call\` | Calls a tool, for example to change a feature flag or create an insight |
| \`hog endpoints\` | Lists, runs, pulls, diffs, and pushes endpoints |
| \`hog schema\` | Generates a typed SDK from the event definitions |
| \`hog mcp add\` | Connects the PostHog MCP server to the agent |
| \`hog auth add\` | Adds scopes to the login |
| \`hog upgrade\` | Updates hog |
| \`hog feedback\` | Sends feedback to the PostHog team |

## Use PostHog in CI

\`hog error-tracking\` uploads source maps and other debug symbols, so stack traces show the source code. In GitHub Actions, GitLab.com, and Depot CI, hog logs in with the OIDC token of the job. Run this once in the repository:

\`\`\`bash
hog ci setup --scope error_tracking:write
\`\`\`

In other CI providers, set \`HOG_PERSONAL_API_KEY\`, \`HOG_PROJECT_ID\`, and \`HOG_HOST\`.

## Files

\`posthog.json\` holds the host and the project ID for a folder. It never holds API keys, so the user can commit it.

## More

- Full CLI docs: https://posthog.com/docs/cli.md
- Move from posthog-cli to hog: https://posthog.com/docs/cli/migrating.md
- Source maps with hog: https://posthog.com/docs/error-tracking/upload-source-maps/cli.md
- PostHog MCP server: https://posthog.com/mcp.md
- Install PostHog by hand: https://posthog.com/docs/getting-started/install.md
- Docs index: https://posthog.com/llms.txt
`
