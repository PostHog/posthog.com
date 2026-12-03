import React from 'react'
import ProductRedesign from 'components/Products/ProductRedesign'
import { ProductAnalyticsVisual } from 'components/Products/ProductHero'

export default function ProductAnalytics(): JSX.Element {
    return (
        <ProductRedesign
            productHandle="product_analytics"
            hero={{
                description:
                    'Analyze data from your product or anywhere in your stack using AI, pre-built tools, or SQL.',
                visual: <ProductAnalyticsVisual />,
            }}
        />
    )
}
