# ProductRedesign

Product-page shell for the body redesign. It renders the same left sidebar as `ProductReaderView`, with the product hero in the article column.

Only `/product-analytics` uses it. Other product pages, and `/product-analytics/pricing`, stay on `ProductReaderView`.

## What stays

The sidebar is built by `buildProductMenuTabs` from the product's `productMenu`, `pricingMenu`, docs nav, and learn nav. The product switcher, tab strip, and SEO title/description/image are the same as `ReaderViewProduct`.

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
- The "Ask PostHog" section (`components/Products/AskPostHog`) renders as the `ask-anything` section if the product data has `ai.examples`. Each chat sets its chart as `visual`, e.g. `<FunnelChart />`, and can point `feature` at an entry in the product's `features` data (e.g. `features.funnels`) to show its headline in the sidebar and its sub-features as follow-up chips. Each chip adds a question and the sub-feature's description to the thread.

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
