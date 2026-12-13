# CLIPage

The page at `/cli`: a landing page for hog, the PostHog CLI. `/hog` redirects to it (`vercel.json`, 302 for now). It is not the reference. The reference is [`/docs/cli`](/docs/cli).

The page is a Unix man page (`man hog`). The man page sections are the structure: NAME, SYNOPSIS, DESCRIPTION, SETUP, COMMANDS, AGENTS, EXIT STATUS, ENVIRONMENT, FILES, SEE ALSO, BUGS, and AUTHORS. All text is in the code font, under a `HOG(1)` header line.

## Files

- `index.tsx`: the page and its sections.
- `install.ts`: the install commands and the agent prompt. The page and the agent brief both read them.
- `InstallCTA.tsx`: one tabbed card (UI `CodeBlock`) with the agent prompt and each install command. SYNOPSIS and NEXT STEP both use it.
- `SetupLadder.tsx`: the `hog setup` steps, as a text table drawn with box-drawing characters. They play once when they scroll into view, and wait on the login step. A hidden list gives screen readers the same steps.
- `box-drawing.css`: loads the box-drawing glyphs and `✓` for the setup table. See below.
- `Pager.tsx`: the `less` status bar at the bottom, and its keys. The `h` help uses UI `Kbd` keycaps.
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

The brief leaves out what only a person needs: the pager, the animations, and the person/agent demo. It starts with what to do for the user, then the install commands. It sends the agent to `hog setup` and stops there, because hog gives the next step in its own output, and the install script says the same thing.

To keep the brief true:

- Put every command, flag, and variable in backticks or a `bash` block. The test fails when one is no longer in `contents/docs`, or when a linked docs page is gone.
- `install.ts` must match the docs install snippet (`contents/docs/error-tracking/_snippets/cli/hog-install.mdx`). The test checks each command.
- Do not copy the `hog setup` protocol (the JSON fields and the step names) into the brief. It is not in the docs, and hog changes it.

## Content rules

- **Copy:** the man page text is in Simplified Technical English (short sentences, active voice, no phrasal verbs, no idioms). Keep the jokes few and short.
- **Install callouts:** the install tabs and the agent prompt appear twice, in SYNOPSIS and in NEXT STEP. Both use `InstallCTA`.
- **The agent prompt** ("Set up PostHog with https://posthog.com/install.sh") worked with all 8 models in the hog install evals. Don't change the words without new tests.
- **Commands and steps** must be real. Check them against `README.md` in [PostHog/hog](https://github.com/PostHog/hog). Keep `STEPS` in `SetupLadder.tsx` in the same order as the setup table there.
- **Demo output** (the query result, the error JSON) is made up, but each field name is real.

## Things that are not obvious

- A window on posthog.com scrolls inside ReaderView's ScrollArea, not the browser. `Pager` finds that viewport with `closest('[data-radix-scroll-area-viewport]')`. The bar is `sticky bottom-0` in it, and the keys listen on it. ReaderView focuses the viewport when the page opens, so the keys work at once, and only in this window.
- The pager keys skip inputs and key presses with a modifier. j/k/g/G scroll, q and h show a message.
- With reduced motion, the setup steps show their final state at once.
- The site loads only the Latin subset of Source Code Pro, which has no box-drawing or block characters. The browser then draws them with another font, and they do not line up. `box-drawing.css` adds the full Source Code Pro file as `Source Code Pro Box`, limited by `unicode-range` to the box-drawing glyphs and `✓`, and the setup table lists it after `Source Code Pro`. The `hog --version` colors are `span`s, because the rest of the page does not use that font.
- The setup table measures its column count from a hidden ruler, so it renders 72 columns on the server and then fits the window. Below 72 columns it drops the Who column and shows the actor under the step name.
