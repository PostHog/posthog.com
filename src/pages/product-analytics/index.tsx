import React from 'react'
import ProductRedesign from 'components/Products/ProductRedesign'
import ProductHero, { FreeTierReceipt, ProductAnalyticsVisual } from 'components/Products/ProductHero'

const PRODUCT_HANDLE = 'product_analytics'

export default function ProductAnalytics(): JSX.Element {
    return (
        <ProductRedesign productHandle={PRODUCT_HANDLE}>
            <section id="overview" className="not-prose scroll-mt-20">
                <ProductHero
                    title="Product analytics"
                    description="Analyze data from your product or anywhere in your stack using AI, pre-built tools, or SQL."
                    visual={<ProductAnalyticsVisual />}
                    aside={<FreeTierReceipt productHandle={PRODUCT_HANDLE} />}
                />
            </section>
        </ProductRedesign>
    )
}
