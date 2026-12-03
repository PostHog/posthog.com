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

The template renders the hero (`components/Products/ProductHero`) as the `overview` section. The hero takes the title, CTAs, and free tier receipt from the product data. You pass `hero.description` and an optional `hero.visual`.

Inside the template, read the product data with `useCurrentProduct()` from `./context` instead of calling `useProduct` again. This template does not render `productMenu` sections.

## Wiring another product later

```tsx
import ProductRedesign from 'components/Products/ProductRedesign'

export default function SessionReplay(): JSX.Element {
    return (
        <ProductRedesign
            productHandle="session_replay"
            hero={{ description: '…', visual: <SessionReplayVisual /> }}
        />
    )
}
```

Leave the pricing page on `ProductReaderView` until that surface is part of the redesign.
