# Workflows documentation snippets

Reusable interactive helpers scoped to `/docs/workflows` MDX pages.

## Tutorial tabs

The dual-path tutorials (`With your agent` and `By hand`) use the shared `components/Tab` group, like other docs pages. Write step headings inside a `Tab.Panel` as JSX, such as `<h3 id="9-test-it">9. Test it</h3>`, not Markdown `###`. This keeps the steps of the hidden tab out of the "Jump to:" table of contents.

## `CopyPrompt` and `SwitchPrompt` (`switch-prompt.tsx`, `copyPromptState.ts`)

Renders the standard "Ask your agent" prompt box (and provider switcher for migration guides).

- **Props:** `prompt` (required), `skill` (optional PostHog agent skill slug), `label` (optional header text, default `Ask your agent`).
- **Clipboard behavior (`createCopyController`):** Prepends `Using the PostHog <skill> skill:` (followed by a space) when `skill` is set, restarts the 2-second `Copied` reset timer on repeated clicks, guards overlapping clipboard writes with an attempt counter so stale rejections cannot overwrite newer successes, reports `Copy failed` if the Clipboard API is missing or rejects, and clears pending timers on unmount.

## Unit tests

Run the snippet unit tests with Node's native test runner:

```bash
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test \
  contents/docs/workflows/_snippets/copyPromptState.test.ts
```
