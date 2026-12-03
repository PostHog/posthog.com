# ProductRedesign

Product-page shell for the body redesign. It renders the same left sidebar as `ProductReaderView` and leaves the article column to its children.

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

`children` is the entire article body. `ReaderView` still applies its article padding and `proseSize="lg"` styles. Wrap sections in `not-prose` so those styles do not leak in, and set `scroll-mt-20` on anything the sidebar should land on:

```tsx
<section id="overview" className="not-prose scroll-mt-20">
    …
</section>
```

Product copy still lives on the product hook (`src/hooks/productData/product_analytics.tsx`). Read it with `useProduct({ handle: 'product_analytics' })` from the page. This template does not render `productMenu` sections.

## Wiring another product later

```tsx
import ProductRedesign from 'components/Products/ProductRedesign'

export default function SessionReplay(): JSX.Element {
    return (
        <ProductRedesign productHandle="session_replay">
            {/* new body */}
        </ProductRedesign>
    )
}
```

Leave the pricing page on `ProductReaderView` until that surface is part of the redesign.
