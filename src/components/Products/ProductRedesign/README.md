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
- The demos section (`components/Products/Demos`) renders after "How it works", with the `demos` id. It shows the places visitors can use PostHog, then the same CTAs as the hero, below on the left. The places show as a grid of four cards (`Demos/Breakout`). The web card (`Demos/WebDemo`) shows a skeleton of the PostHog app: the products list, with the logo at the top, and the product's page. Only the current product shows by name, with its `Icon` and `color` from the product data. The other products in the list show as gray blocks. The page body comes from the product's `webDemo` (for example, `<ProductAnalyticsWebDemo />` from `Demos/ProductAnalytics.tsx`), which can build on the `Block` and `Card` skeleton pieces that `WebDemo` exports. A demo lays out on a fixed 960×600 canvas and scales to fit, so the card is a smaller copy of the window. The cards have the same 8:5 shape. An expanded card does not render its demo, because the logo's SVG uses fixed ids and two copies on the page break its gradient. The other cards are placeholders for now, until their demos are designed. Each card is its own button. When you hover over or focus a card, it lifts. A click flies that card out of the page window into one large window, centered on the desktop below the taskbar. The window is as large as fits while it stays 8:5, the same shape as the card, up to 1.2 times the canvas width, so the demo never scales far above its real size. Like a page window with no toolbar, it has no title bar, only a close button in the top-right corner. The window is an overlay that looks like a real window, because `addWindow` replaces the focused window. The flight is a browser view transition with its timing in CSS. Browsers without view transitions open the window without the flight. The window's close button, Esc, or a click on the backdrop flies the window back into its card. Narrow screens get the grid only. The sidebar entry is "Where it works". The title starts with the product's `webAction` (for example, "Build funnels, anywhere"), the main thing visitors do with the product. The action must make sense on every surface, not only in the web app. The allowance comes from the product's `freeLimit` and `unit`. If the product has no `webAction` or `freeLimit`, the section does not render.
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
