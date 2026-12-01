# Workflows documentation snippets

Reusable interactive helpers scoped to `/docs/workflows` MDX pages.

## `TutorialTabs` (`tutorial-tabs.tsx`, `tutorialTabHash.ts`)

Wraps Headless UI `Tab.Group` for dual-path Workflows tutorials (`With your agent` and `By hand`) so deep links to step headings inside inactive tabs continue to work while keeping Gatsby's right-hand "Jump to:" table of contents free of hidden tab headings.

### Requirements for callers

- **Keep inactive panels mounted.** Use `components/Tab` (`Tab.List`, `Tab`, `Tab.Panels`, `Tab.Panel`), which passes `static={true}` and toggles the `hidden` class on inactive panels. `TutorialTabs` scans direct `[role="tabpanel"]` children inside its own root element to find target heading IDs; if a caller unmounts inactive panels, deep links into inactive panels cannot be resolved.
- **Add explicit `id` attributes on JSX step headings.** Use `<h3 id="9-test-it">9. Test it</h3>` instead of Markdown `###` headings inside `<Tab.Panel>` so Gatsby's `node.headings` omits hidden tab entries from the page TOC while keeping fragment targets addressable.
- **Avoid nested `<Tab.Group>` URL conflicts.** `TutorialTabs` ignores nested `[role="tabpanel"]` elements when resolving fragment owners, and only the active window reacts to URL changes.

### Fragment and query-parameter behavior

- **Window-scoped resolution:** `TutorialTabs` reads `useApp().focusedWindow` and `useWindow().appWindow`. Only the active window whose `appWindow.path` matches `window.location.pathname` responds to fragment or history changes, and element lookups stay strictly inside that component's own `rootRef` (never `document.getElementById`). Multiple open tutorial windows with shared IDs such as `#connect-your-agent` do not interfere with each other.
- **Precedence:** On load or navigation, a URL `#fragment` matching an `id` inside one of this component's direct panels wins over `?tab=`. When a fragment matches a hidden panel, `TutorialTabs` switches to that panel and waits until the panel is no longer `hidden` before calling `scrollIntoView({ block: 'start' })`. If the fragment does not match a panel, `?tab=<Tab label>` selects the matching tab; otherwise it falls back to tab `0` on initial load and preserves the current tab on same-page `hashchange` events.
- **Manual tab switches:** Selecting a tab changes only the visible panel. It does not write the URL or add a history entry, so refocusing the window or pressing Back never undoes the reader's choice. Link to a tab with `?tab=<Tab label>` or a step heading's `#id`.

### Example

```mdx
import Tab from "components/Tab"
import { TutorialTabs } from "../_snippets/tutorial-tabs"

<TutorialTabs tabs={['With your agent', 'By hand']}>
<Tab.List>
  <Tab>With your agent</Tab>
  <Tab>By hand</Tab>
</Tab.List>
<Tab.Panels>
  <Tab.Panel>
    <h3 id="connect-your-agent">Connect your agent</h3>
  </Tab.Panel>
  <Tab.Panel>
    <h3 id="9-test-it">9. Test it</h3>
  </Tab.Panel>
</Tab.Panels>
</TutorialTabs>
```

## `CopyPrompt` and `SwitchPrompt` (`switch-prompt.tsx`, `copyPromptState.ts`)

Renders the standard "Ask your agent" prompt box (and provider switcher for migration guides).

- **Props:** `prompt` (required), `skill` (optional PostHog agent skill slug), `label` (optional header text, default `Ask your agent`).
- **Clipboard behavior (`createCopyController`):** Prepends `Using the PostHog <skill> skill:` (followed by a space) when `skill` is set, restarts the 2-second `Copied` reset timer on repeated clicks, guards overlapping clipboard writes with an attempt counter so stale rejections cannot overwrite newer successes, reports `Copy failed` if the Clipboard API is missing or rejects, and clears pending timers on unmount.

## Unit tests

Run the snippet unit tests with Node's native test runner:

```bash
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test \
  contents/docs/workflows/_snippets/copyPromptState.test.ts \
  contents/docs/workflows/_snippets/tutorialTabHash.test.ts
```
