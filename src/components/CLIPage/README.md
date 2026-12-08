# CLIPage

The page at `/cli`: a landing page for hog, the PostHog CLI. `/hog` redirects to it (`vercel.json`, 302 for now). It is not the reference. The reference is [`/docs/cli`](/docs/cli).

The page is a Unix man page (`man hog`). The man page sections are the structure: NAME, SYNOPSIS, DESCRIPTION, SETUP, COMMANDS, AGENTS, EXIT STATUS, ENVIRONMENT, FILES, SEE ALSO, and BUGS. Hedgehogs write notes in the right margin. Under `@4xl/reader-content`, each note sits under its section.

## Files

- `index.tsx`: the page and its sections.
- `install.ts`: the install commands and the agent prompt. The page and the agent brief both read them.
- `SetupLadder.tsx`: the `hog setup` steps. They play once when they scroll into view, and wait on the login step. `onLogin` tells the page to stamp the hoggie in the margin.
- `Pager.tsx`: the `less` status bar at the bottom, and its keys.
- `agentBrief.ts`: `buildCliBrief()` returns the agent brief as Markdown.
- `agentBrief.test.ts`: run it before you change the brief or the install commands.

```bash
pnpm test:agent-briefs
```

## The agent brief

The brief follows the steps in [`components/AgentBrief`](../AgentBrief/README.md):

1. The build writes it to `/cli.md` (`generateCliMd` in `gatsby/rawMarkdownUtils.ts`, called in `gatsby/onPostBuild.ts`).
2. The "Are you an agent?" link under the NAME section shows the same text on the page.
3. `middleware.ts` serves `/cli.md` when an agent fetches `/cli`. `middleware.test.ts` covers it.
4. The page adds a `<link rel="alternate" type="text/markdown">` with Helmet.
5. `llms.txt` links to it, under "Agent resources".

The brief leaves out what only a person needs: the margin notes, the pager, the animations, and the person/agent demo. It starts with what to do for the user, then the install commands. It sends the agent to `hog setup` and stops there, because hog gives the next step in its own output, and the install script says the same thing.

To keep the brief true:

- Put every command, flag, and variable in backticks or a `bash` block. The test fails when one is no longer in `contents/docs`, or when a linked docs page is gone.
- `install.ts` must match the docs install snippet (`contents/docs/error-tracking/_snippets/cli/hog-install.mdx`). The test checks each command.
- Do not copy the `hog setup` protocol (the JSON fields and the step names) into the brief. It is not in the docs, and hog changes it.

## Content rules

- **Copy:** the man page text is in Simplified Technical English (short sentences, active voice, no phrasal verbs, no idioms). The jokes live in the margin notes. Keep the man page body plain.
- **Install callouts:** the install tabs and the agent prompt appear twice, in SYNOPSIS and in the box at the end. Both use `Install`.
- **The agent prompt** ("Set up PostHog with https://posthog.com/install.sh") worked with all 8 models in the hog install evals. Don't change the words without new tests.
- **Commands and steps** must be real. Check them against `hog/README.md` in the PostHog repo. Keep `STEPS` in `SetupLadder.tsx` in the same order as the setup table there.
- **Demo output** (the query result, the error JSON) is made up, but each field name is real.

## Things that are not obvious

- A window on posthog.com scrolls inside ReaderView's ScrollArea, not the browser. `Pager` finds that viewport with `closest('[data-radix-scroll-area-viewport]')`. The bar is `sticky bottom-0` in it, and the keys listen on it. ReaderView focuses the viewport when the page opens, so the keys work at once, and only in this window.
- The pager keys skip inputs and key presses with a modifier. j/k/g/G scroll, q and h show a message.
- With reduced motion, the setup steps show their final state at once.
- The site's code font (Source Code Pro) has no box-drawing or block characters, so the browser draws them with another font and they do not line up. The `hog --version` colors are `span`s for this reason.
