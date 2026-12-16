# ProductRedesign

Product-page shell for the body redesign. It renders the same left sidebar as `ProductReaderView`, with the product hero in the article column.

Only `/product-analytics` uses it. Other product pages, and `/product-analytics/pricing`, stay on `ProductReaderView`.

## What stays

The sidebar is built by `buildProductMenuTabs` from the product's `pricingMenu`, docs nav, and learn nav. The Product tab lists the template's own `sections` array, which also renders the page, so the sidebar always matches the sections. The product's `productMenu` is not used here, because the live product page renders from it. The product switcher, tab strip, and SEO title/description/image are the same as `ReaderViewProduct`.

Sidebar links on the Product tab scroll to an element whose `id` matches the menu item `slug`, searched inside the content wrapper. Visible Product Analytics slugs:

- `overview`
- `applications`
- `key-features`
- `ask-anything`
- `installation`
- `feature-comparison`
- `community`
- `getting-started`

Pricing, Docs, and Learn tabs still navigate away. Those surfaces are unchanged.

## What you own

All copy comes from the product data file (`src/hooks/productData/<product>.tsx`), so copy changes happen there:

- The hero (`components/Products/ProductHero`) renders as the `overview` section. It takes the title, CTAs, free tier receipt, `hero.description`, and the optional `hero.visual` from the product data.
- The "Ask PostHog" section (`components/Products/AskPostHog`) renders as the `ask-anything` section if the product data has `ai.examples`. Each chat sets its chart as `visual`, e.g. `<FunnelChart />`, and can point `feature` at an entry in the product's `features` data (e.g. `features.funnels`) to show its headline in the sidebar and its sub-features as follow-up chips. Each chip adds a question and the sub-feature's description to the thread. Visitors can also type follow-ups: the `/api/ask-posthog` function sends the conversation to Inkeep and returns the answer. In an example chat, the example's question and answer are sent as context, marked as sample data that Inkeep didn't write. The plus button in the "Chats" header starts an empty chat. The new chat opens on a starter screen until the visitor asks a question. After the first question, the chat shows at the top of the Recent list, titled with that question. Visitors can start as many chats as they like and switch between them. Each one keeps its messages, and a chat that is waiting for an answer keeps waiting while the visitor reads another. A red dot marks a chat with an answer the visitor hasn't opened yet, and every example except the first starts unread. Chats are not saved, so they last for the current visit only. It needs `INKEEP_API_KEY` (an Inkeep API assistant key, kept server-side) in the environment.
- The "How it works" section (`components/Products/HowItWorks`) renders after the "Ask PostHog" section, with the `how-it-works` id. It shows four step cards (`components/UI/Card`) in a `components/UI/Carousel`, each with a static image from Cloudinary. The copy is the same on every product, so it lives in the component, not in product data. Each card is 20rem wide on every window size (or the full width, if the window is narrower). The cards scroll sideways, snap to the center, and stop at the first and last card. Each edge fades while there are more cards past it.
- The demos section (`components/Products/Demos`) renders after "How it works", with the `demos` id. It shows the places visitors can use PostHog, then the same CTAs as the hero, below on the left. The places show as four cards (`Demos/DemoStack`). The web card (`Demos/WebDemo`) shows a skeleton of the PostHog app: the products list, with the logo at the top, and the product's page. Only the current product shows by name, with its `Icon` and `color` from the product data. The other products in the list show as gray blocks. The page body comes from the product's `webDemo` (for example, `<ProductAnalyticsWebDemo />` from `Demos/ProductAnalytics.tsx`), which can build on the skeleton pieces in `Demos/Skeleton` (`Block`, `Card`, `Rule`, and `Background`). The Slack card (`Demos/SlackDemo`) shows a skeleton of Slack: the workspace rail, the channel list, the channel header, and the message box. It uses Slack's colors, the same ones as the `/slack` page (`SlackApp/SlackWindow`): the aubergine sidebar, the blue current channel, and the white message pane, which is dark in dark mode. The pane runs to the card's right, top, and bottom edges, so the card's rounded corners clip it at every size. `SlackDemo` exports `Mention` (an @-mention in Slack's link colors) and `PANE_TEXT` for the messages. The messages come from the product's `slackDemo` (for example, `<ProductAnalyticsSlackDemo />`, where a teammate asks @PostHog and PostHog replies with a chart). The CLI card (`Demos/CLIDemo`) shows a skeleton of a terminal: the title bar and the session. It uses the same dark terminal colors as the homepage's agent demos (`Home/DataStory/Query/AgentWindow`), in both color modes. `CLIDemo` exports `Prompt` (a `$` prompt before a command), `Output` (a line of output that isn't spelled out), and `TERMINAL_TEXT`, `TERMINAL_MUTED`, and `TERMINAL_RULE`. The session comes from the product's `cliDemo` (for example, `<ProductAnalyticsCLIDemo />`, where `hog query run`, the PostHog CLI, prints the funnel's steps as a table, the way hog prints a result at a terminal. hog draws no charts, so a demo must not show one). The MCP card (`Demos/MCPDemo`) shows a skeleton of Claude Desktop, an AI client that uses the PostHog MCP server: the title bar, a centered chat column, and the message box. It uses the same Claude colors as the homepage's agent demos, in light and dark mode. `MCPDemo` exports `CLAUDE_TEXT`, `CLAUDE_BUBBLE` (your message), `CLAUDE_CARD` (a card in the chat), and `CLAUDE_STROKE`. The chat comes from the product's `mcpDemo` (for example, `<ProductAnalyticsMCPDemo />`, where you ask Claude for a funnel, Claude calls the PostHog tools, and the funnel shows as an MCP app in the chat, the way the `render-ui` tool shows results). Do not show the PostHog logo in a second demo, because its SVG uses fixed ids and a second copy breaks its gradient. A demo is an SVG scene (`Scene` from `Demos/Skeleton`) with a fixed 800×500 `viewBox`, so it looks the same at every size and scales to fill its card with no JavaScript. The `webDemo`, `slackDemo`, `cliDemo`, and `mcpDemo` draw in their body's coordinates (`WEB_BODY`, `SLACK_BODY`, `CLI_BODY`, and `MCP_BODY`), and its colors come from the color tokens (`fill-accent`, `stroke-border`), so it follows the color scheme. Borders use `vector-effect: non-scaling-stroke`, so they stay 1px at every size. The stacked card is exactly two grid cards in size, so a demo has the same shape in both: the grid gap (1.5rem) is three cascade steps (0.5rem). Render the logo only once on the page, because its SVG uses fixed ids and a second copy breaks its gradient. The cards show in a 2×2 grid, at every container width. Each card is a button, which lifts when you hover over or focus it. When you click a card, the cards move into a stack that is as large as the grid, like cascaded windows. The card you clicked is in front, in the upper left, and each card behind it is a little lower and to the right. A click on the edge of a card behind brings that card to the front. A click on the front card spreads the cards out into the grid again. The section is the same height in both states, so the page below does not move. The sidebar entry is "Where it works". The title starts with the product's `webAction` (for example, "Build funnels, anywhere"), the main thing visitors do with the product. The action must make sense on every surface, not only in the web app. The allowance comes from the product's `freeLimit` and `unit`. If the product has no `webAction` or `freeLimit`, the section does not render.
- The customer reviews section (`components/Products/CustomerReviews`) renders after the demos section, with the `reviews` id. It shows the first three quotes in `useCustomers` that are tagged with this product's handle. The GitHub star count loads in the browser from the GitHub API. If no customer has a quote for the product, the section does not render.
- The team section (`components/Products/ProductTeam`) renders after the reviews, with the `team` id. It loads the product's `teamSlug` team with `useTeam`, the same data as the team page, and reuses that page's `Description`, `TeamImage`, and `TeamMember` cards. Team leads show first. If the product has no `teamSlug`, or the team has not loaded, the section does not render.
- The FAQ section (`components/Products/ProductFAQ`) is the last section, with the `faq` id. For now it shows the pricing page's FAQ (`faqs` in `pages-content/pricing-data`), all in the "Pricing" category. Category buttons on the left filter the shared `Accordion`. The section stays inside `prose` so the answers keep their link and paragraph styles.

Product-specific visuals live in code, in a folder or file named after the product (for example `ProductHero/ProductAnalytics` and `AskPostHog/ProductAnalytics.tsx`). Import them into the product data file directly, not through `ProductHero/index.tsx`.

Inside the template, read the product data with `useCurrentProduct()` from `./context` instead of calling `useProduct` again. This template does not render `productMenu` sections.

## Wiring another product later

```tsx
import ProductRedesign from 'components/Products/ProductRedesign'

export default function SessionReplay(): JSX.Element {
    return (
        <ProductRedesign productHandle="session_replay" />
    )
}
```

Leave the pricing page on `ProductReaderView` until that surface is part of the redesign.
