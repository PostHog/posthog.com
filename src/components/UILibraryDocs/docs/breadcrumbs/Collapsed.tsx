import React from 'react'
import { Breadcrumbs } from 'components/UI/Breadcrumbs'

export default function Collapsed(): JSX.Element {
    return (
        <Breadcrumbs
            maxItems={3}
            items={[
                { label: 'Home', to: '/' },
                { label: 'Docs', to: '/docs' },
                { label: 'Product analytics', to: '/docs/product-analytics' },
                { label: 'Insights', to: '/docs/product-analytics/insights' },
                'Trends',
            ]}
        />
    )
}
