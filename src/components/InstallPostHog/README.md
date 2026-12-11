# InstallPostHog

Tells the reader how to install PostHog in an app. It says one thing to people and another to agents.

- **People** see three options, in this order:
  1. **Prompt**: the agent prompt, `Set up PostHog with https://posthog.com/install.sh`, to paste into a coding agent.
  2. **Wizard**: `npx hog wizard`, which runs hog's wizard without installing hog. The site no longer sends people to `@posthog/wizard`.
  3. **Manual**: what the page gives for a manual install.

  With `manual`, the three options are tabs. Without it, the prompt and the wizard show as two code blocks, one after the other, because the page already has its own manual options. Each code block label tells the reader what to do, so the component adds no paragraph above the blocks.
- **Agents** (the page's Markdown export, `<page>.md`) get the agent prompt only. Nothing else. With `flagCommand`, the prompt names the product.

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
| `manual` | `ReactNode` | Optional. The content of the "Manual" tab. A string becomes a paragraph. Leave it out where the page has its own manual options, such as the other tabs on `/docs/getting-started/install`. Then the component shows no tabs. |
| `flagCommand` | `FlagCommand` | Optional. The page's wizard rollout, e.g. `{ flag: 'error-tracking-new-wizard', command: 'error-tracking' }`. Its subcommand names the product in the prompt: "Set up PostHog with error tracking: https://posthog.com/install.sh". People and agents both get that prompt. The Wizard tab stays `npx hog wizard`. |

## Where it is used

- `contents/docs/components/AgentIntegrationSection.mdx`: the "Install PostHog" section at the top of each framework install page (123 pages).
- `/docs/getting-started/install`, the "With AI" tab. The product pages' Install section shows the same snippet.
- The installation index pages of product analytics, web analytics, feature flags, experiments, and surveys.

## Related

- `PlatformInstall` (and `WizardCommand`, which wraps it) gives agents the same prompt in place of the plain `npx @posthog/wizard` command. Commands with a subcommand, such as `mcp add` or `error-tracking`, do not change.
- `components/Docs/Audience` splits the content. `gatsby/turndownService.ts` drops `data-audience="humans"` and keeps the hidden agent content.
