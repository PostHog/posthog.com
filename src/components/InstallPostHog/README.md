# InstallPostHog

Tells the reader how to install PostHog in an app. It says one thing to people and another to agents.

- **People** see three options, in this order:
  1. **For agents**: the agent prompt, `Set up PostHog with https://posthog.com/install.sh`, to paste into a coding agent.
  2. **For humans**: `npx hog@latest wizard`, which runs the Wizard through hog without installing hog. The site no longer sends people to `@posthog/wizard`.
  3. **For cavemen**: what the page gives for a manual install.

  The three options are tabs. Each code block label tells the reader what to do, so the component adds no paragraph above the blocks.
- **Agents** (the page's Markdown export, `<page>.md`) get `AgentInstallSteps` only: the install script and `hog setup`.

The prompt comes from `components/CLIPage/install.ts`, the same constant that `/cli` and `/cli.md` use. The wording passed the hog install evals on all 8 models. Don't change it without new tests.

## Usage

In MDX, import it. It is not a global shortcode.

```mdx
import InstallPostHog from 'components/InstallPostHog'

## Install PostHog

<InstallPostHog framework="React" manual="Follow the rest of this guide to install the SDK by hand." />
```

| Prop | Type | Description |
| --- | --- | --- |
| `framework` | `string` | Optional. Names the project in the copy, e.g. "your React project". |
| `manual` | `ReactNode` | Required. The content of the "For cavemen" (manual) tab. A string becomes a paragraph. `/docs/getting-started/install` passes the library and framework picker. |
| `product` | `string` | Optional. A hog product ID, e.g. `error-tracking`. The prompt names the product, the "For humans" tab runs `npx hog@latest wizard error-tracking`, and agents get `hog setup error-tracking`. |
| `tabs` | `[string, string, string]` | Optional. The `?tab=` values that open each tab, such as `['prompt', 'wizard', 'manual']`. |

## Where it is used

- `contents/docs/components/AgentIntegrationSection.mdx`: the "Install PostHog" section at the top of each framework install page (123 pages).
- `/docs/getting-started/install`, the "With an agent" tab. The product pages' Install section shows the same snippet.
- The installation index pages of product analytics, web analytics, feature flags, experiments, and surveys.

## Related

- `PlatformInstall` (and `WizardCommand`, which wraps it) gives agents the same `AgentInstallSteps` in place of the plain wizard command. Commands with a subcommand, such as `mcp add` or `error-tracking`, do not change.
- `components/Docs/Audience` splits the content. `gatsby/turndownService.ts` drops `data-audience="humans"` and keeps the hidden agent content.
